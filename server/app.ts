/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { createHash } from 'node:crypto'
import { OEUVRES } from '../src/data/oeuvres'
import { appliquerGardeFous } from '../src/lib/parcours/garde-fous'
import { masquerDonneesPerso, nettoyerPrecision } from '../src/lib/parcours/masquer'
import { detecterDetournement, detecterHorsSujet } from '../src/lib/parcours/prompt'
import { composerSansIA, titreVisite } from '../src/lib/parcours/sans-ia'
import {
  PRECISION_MAX,
  type DemandeVisite,
  type EtatSante,
  type ParcoursResultat,
  type RaisonSansIA,
} from '../src/lib/parcours/types'
import {
  appelerGemini,
  cleConfiguree as cleConfigureeParDefaut,
  EchecCopilote,
  MODELE,
  type ReponseModele,
} from './copilote'
import { BudgetJournalier, CacheLRU, Disjoncteur, LimiteurDebit } from './memoire'
import { normaliser, SchemaDemande } from './validation'

export interface Dependances {
  appelerModele: (d: DemandeVisite, precisionMasquee: string) => Promise<ReponseModele>
  cleConfiguree: () => boolean
  maintenant: () => number
  originesAutorisees: string[]
}

const TAILLE_MAX_CORPS = 4096

const ENTETES = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function json(corps: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corps), { status, headers: { ...ENTETES, ...extra } })
}

function erreur(status: number, message: string, extra: Record<string, string> = {}): Response {
  return json({ erreur: message }, status, extra)
}

function empreinteVisiteur(request: Request): string {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'inconnu'
  return createHash('sha256').update(ip).digest('hex').slice(0, 16)
}

function origineAutorisee(request: Request, autorisees: string[]): boolean {
  const origine = request.headers.get('origin')
  if (!origine) return true
  try {
    return new URL(origine).host === new URL(request.url).host || autorisees.includes(origine)
  } catch {
    return false
  }
}

export function creerApp(surcharges: Partial<Dependances> = {}) {
  const deps: Dependances = {
    appelerModele: appelerGemini,
    cleConfiguree: cleConfigureeParDefaut,
    maintenant: () => Date.now(),
    originesAutorisees: (process.env.ORIGINES_AUTORISEES ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    ...surcharges,
  }

  const cache = new CacheLRU<ParcoursResultat>(200, 60 * 60 * 1000)
  const limiteur = new LimiteurDebit(Number(process.env.COPILOTE_MAX_PAR_IP ?? 10), 10 * 60 * 1000)
  const budget = new BudgetJournalier(Number(process.env.COPILOTE_MAX_PAR_JOUR ?? 500))
  const disjoncteur = new Disjoncteur(3, 60 * 1000)
  const compteurs = { appelsIA: 0, appelsDepuisCache: 0 }

  function etatSante(): EtatSante {
    const maintenant = deps.maintenant()
    let raison: RaisonSansIA | null = null
    if (!deps.cleConfiguree()) raison = 'cle-absente'
    else if (disjoncteur.ouvert(maintenant)) raison = 'ia-indisponible'
    return {
      ia: raison ? 'indisponible' : 'disponible',
      raison,
      modele: MODELE,
      appelsIA: compteurs.appelsIA,
      appelsDepuisCache: compteurs.appelsDepuisCache,
    }
  }

  async function parcours(request: Request): Promise<Response> {
    const debut = deps.maintenant()
    if (!origineAutorisee(request, deps.originesAutorisees)) return erreur(403, 'Origine non autorisée.')
    if (!request.headers.get('content-type')?.includes('application/json')) {
      return erreur(415, 'Le corps de la requête doit être du JSON.')
    }

    const brut = await request.text()
    if (brut.length > TAILLE_MAX_CORPS) return erreur(413, 'Demande trop longue.')

    let donnees: unknown
    try {
      donnees = JSON.parse(brut)
    } catch {
      return erreur(400, 'JSON invalide.')
    }
    const verif = SchemaDemande.safeParse(donnees)
    if (!verif.success) return erreur(400, 'Demande invalide : vérifiez la durée, les intérêts et les besoins.')

    const demande = normaliser(verif.data)
    const { texte: precisionMasquee, masques } = masquerDonneesPerso(nettoyerPrecision(demande.precision, PRECISION_MAX))
    const sansIA = (raison: RaisonSansIA) => json(composerSansIA(demande, OEUVRES, raison, deps.maintenant() - debut))

    if (verif.data.sansIA) return sansIA('choix-visiteur')
    if (!deps.cleConfiguree()) return sansIA('cle-absente')
    if (disjoncteur.ouvert(deps.maintenant())) return sansIA('ia-indisponible')

    const cle = JSON.stringify({ ...demande, precision: precisionMasquee.toLowerCase() })
    const enCache = cache.get(cle, deps.maintenant())
    if (enCache) {
      compteurs.appelsDepuisCache++
      return json({ ...enCache, depuisCache: true, appelsIA: 0, jetons: null, dureeMs: deps.maintenant() - debut })
    }

    if (!limiteur.autoriser(empreinteVisiteur(request), deps.maintenant()) || !budget.consommer(deps.maintenant())) {
      return sansIA('quota')
    }

    let reponse: ReponseModele
    try {
      compteurs.appelsIA++
      reponse = await deps.appelerModele(demande, precisionMasquee)
      disjoncteur.succes()
    } catch (e) {
      const raison = e instanceof EchecCopilote ? e.raison : 'erreur'
      if (raison !== 'refus') disjoncteur.echec(deps.maintenant())
      console.warn(`[copilote] mode sans IA : ${raison}`)
      return sansIA(raison)
    }

    const detournement = detecterDetournement(demande.precision)
    const sortie = { ...reponse.sortie, titre: titreVisite(demande) }
    sortie.horsSujet = sortie.horsSujet || detournement || detecterHorsSujet(demande.precision)
    const verifiee = appliquerGardeFous(sortie, demande, OEUVRES)
    if (detournement) {
      verifiee.incertitudes.unshift(
        "Votre texte demandait autre chose qu'une visite (secrets, règles). Le copilote l'a ignoré. Il n'a d'ailleurs aucune clé.",
      )
    }
    if (sortie.horsSujet && verifiee.confiance === 'elevee') verifiee.confiance = 'moyenne'
    const resultat: ParcoursResultat = {
      mode: 'ia',
      raisonSansIA: null,
      ...verifiee,
      dureeDemandee: demande.duree,
      appelsIA: 1,
      depuisCache: false,
      modele: reponse.modele,
      dureeMs: deps.maintenant() - debut,
      donneesEnvoyees: {
        duree: demande.duree,
        interets: demande.interets,
        besoins: demande.besoins,
        precision: precisionMasquee,
        masques,
      },
      jetons: reponse.jetons,
    }
    cache.set(cle, resultat, deps.maintenant())
    return json(resultat)
  }

  async function handleApi(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    const route = pathname.replace(/\/+$/, '')
    try {
      if (route === '/api/sante') {
        if (request.method !== 'GET') return erreur(405, 'Méthode non autorisée.', { Allow: 'GET' })
        return json(etatSante())
      }
      if (route === '/api/parcours') {
        if (request.method !== 'POST') return erreur(405, 'Méthode non autorisée.', { Allow: 'POST' })
        return await parcours(request)
      }
      return erreur(404, 'Route inconnue.')
    } catch {
      console.error('[copilote] erreur inattendue')
      return erreur(500, 'Erreur interne du serveur.')
    }
  }

  return { handleApi, etatSante }
}

const appParDefaut = creerApp()
export const handleApi = appParDefaut.handleApi
