/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { OEUVRES } from '@/data/oeuvres'
import { composerSansIA } from '@/lib/parcours/sans-ia'
import type { DemandeVisite, EtatSante, ParcoursResultat, RaisonSansIA } from '@/lib/parcours/types'

const DELAI_CLIENT_MS = 30_000

export class ErreurDemande extends Error {}

export async function lireSante(signal?: AbortSignal): Promise<EtatSante | null> {
  try {
    const r = await fetch('/api/sante', { signal, headers: { accept: 'application/json' } })
    if (!r.ok) return null
    return (await r.json()) as EtatSante
  } catch {
    return null
  }
}

function localement(d: DemandeVisite, raison: RaisonSansIA, debut: number): ParcoursResultat {
  return composerSansIA(d, OEUVRES, raison, Math.round(performance.now() - debut))
}

export async function composerVisite(
  d: DemandeVisite,
  options: { sansIA: boolean; signal: AbortSignal },
): Promise<ParcoursResultat> {
  const debut = performance.now()

  if (options.sansIA) return localement(d, 'choix-visiteur', debut)

  const delai = AbortSignal.timeout(DELAI_CLIENT_MS)
  try {
    const r = await fetch('/api/parcours', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(d),
      signal: AbortSignal.any([options.signal, delai]),
    })
    if (r.ok) return (await r.json()) as ParcoursResultat
    if (r.status === 400 || r.status === 413) {
      const corps = (await r.json().catch(() => null)) as { erreur?: string } | null
      throw new ErreurDemande(corps?.erreur ?? 'Demande invalide.')
    }
    return localement(d, 'erreur', debut)
  } catch (e) {
    if (e instanceof ErreurDemande) throw e
    if (options.signal.aborted) throw e
    return localement(d, delai.aborted ? 'delai-depasse' : 'hors-ligne', debut)
  }
}
