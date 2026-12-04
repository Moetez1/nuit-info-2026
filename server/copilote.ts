/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { ApiError, FinishReason, GoogleGenAI } from '@google/genai'
import { OEUVRES } from '../src/data/oeuvres'
import type { SortieBrute } from '../src/lib/parcours/garde-fous'
import { construireMessage, construireSchema, construireSysteme, lireSortie } from '../src/lib/parcours/prompt'
import type { DemandeVisite, RaisonSansIA } from '../src/lib/parcours/types'

export const MODELE = process.env.GEMINI_MODELE?.trim() || 'gemini-3.5-flash-lite'

function cle(): string {
  return (process.env.GEMINI_API_KEY ?? '').trim()
}
export const DELAI_MS = Number(process.env.COPILOTE_DELAI_MS || 20_000)
export const MAX_JETONS_SORTIE = 1500

const SYSTEME = construireSysteme(OEUVRES)
const SCHEMA = construireSchema(OEUVRES)

export interface ReponseModele {
  sortie: SortieBrute
  modele: string
  jetons: { entree: number; sortie: number }
}

export class EchecCopilote extends Error {
  readonly raison: RaisonSansIA
  constructor(raison: RaisonSansIA, message: string) {
    super(message)
    this.raison = raison
  }
}

let client: GoogleGenAI | null = null
function obtenirClient(): GoogleGenAI {
  client ??= new GoogleGenAI({ apiKey: cle() })
  return client
}

export function cleConfiguree(): boolean {
  return cle().length > 0
}

export async function appelerGemini(d: DemandeVisite, precisionMasquee: string): Promise<ReponseModele> {
  const controleur = new AbortController()
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MS)
  const debut = Date.now()
  const appeler = () =>
    obtenirClient().models.generateContent({
      model: MODELE,
      contents: construireMessage(d, precisionMasquee),
      config: {
        systemInstruction: SYSTEME,
        responseMimeType: 'application/json',
        responseJsonSchema: SCHEMA,
        temperature: 0.4,
        maxOutputTokens: MAX_JETONS_SORTIE,
        abortSignal: controleur.signal,
      },
    })
  let reponse
  try {
    try {
      reponse = await appeler()
    } catch (e) {
      const passager = !(e instanceof ApiError) || e.status >= 500
      if (!passager || controleur.signal.aborted || Date.now() - debut > DELAI_MS / 2) throw e
      await new Promise((r) => setTimeout(r, 400))
      reponse = await appeler()
    }
  } catch (e) {
    if (controleur.signal.aborted) throw new EchecCopilote('delai-depasse', 'timeout')
    if (e instanceof ApiError) {
      if (e.status === 429) throw new EchecCopilote('quota', 'rate limited by provider')
      if (e.status === 401 || e.status === 403) throw new EchecCopilote('ia-indisponible', 'authentication failed')
      if (e.status === 400) throw new EchecCopilote('erreur', `bad request: ${e.message.slice(0, 200)}`)
      throw new EchecCopilote('erreur', `api error ${e.status}`)
    }
    throw new EchecCopilote('ia-indisponible', 'connection failed')
  } finally {
    clearTimeout(minuteur)
  }

  const candidat = reponse.candidates?.[0]
  if (!candidat || candidat.finishReason === FinishReason.SAFETY || reponse.promptFeedback?.blockReason) {
    throw new EchecCopilote('refus', 'blocked by safety filters')
  }
  const sortie = lireSortie(reponse.text ?? '')
  if (!sortie) throw new EchecCopilote('reponse-invalide', `unusable answer (finish: ${candidat.finishReason})`)

  return {
    sortie,
    modele: reponse.modelVersion || MODELE,
    jetons: {
      entree: reponse.usageMetadata?.promptTokenCount ?? 0,
      sortie: (reponse.usageMetadata?.candidatesTokenCount ?? 0) + (reponse.usageMetadata?.thoughtsTokenCount ?? 0),
    },
  }
}
