// Degraded mode: composes a visit with simple, predictable rules. No AI involved.
// Used when the visitor asks for it, when the AI fails, and directly in the browser
// when the server cannot be reached.
import { SALLES_PAR_ID } from '../../data/salles'
import { estSouvenir, type Oeuvre } from '../../data/types'
import {
  LIBELLES_INTERETS,
  type DemandeVisite,
  type EtapeParcours,
  type ParcoursResultat,
  type RaisonSansIA,
} from './types'

function score(o: Oeuvre, d: DemandeVisite): number {
  let s = 0
  if (d.interets.length === 0 || d.interets.includes(o.salle)) s += 4
  if (d.besoins.includes('enfants') && o.enfants) s += 2
  if (d.besoins.includes('malvoyance')) s += (o.audioDescription ? 2 : 0) + (o.tactile ? 1 : 0)
  if (d.besoins.includes('malentendance') && !o.audioDescription) s += 0.5
  return s
}

/** Walking order: rooms in museum order, then by year inside a room. */
export function ordreDeVisite(a: Oeuvre, b: Oeuvre): number {
  return SALLES_PAR_ID[a.salle].ordre - SALLES_PAR_ID[b.salle].ordre || a.annee - b.annee
}

function pourquoiSansIA(o: Oeuvre, d: DemandeVisite): string {
  const raisons: string[] = []
  if (d.interets.includes(o.salle)) raisons.push(`correspond à votre intérêt pour ${LIBELLES_INTERETS[o.salle].toLowerCase()}`)
  if (d.besoins.includes('enfants') && o.enfants) raisons.push('plaît aux enfants')
  if (d.besoins.includes('malvoyance') && o.audioDescription) raisons.push('audio-description disponible')
  if (d.besoins.includes('malvoyance') && o.tactile) raisons.push('maquette à toucher')
  if (raisons.length === 0) raisons.push(estSouvenir(o) ? 'un souvenir du futur pour équilibrer la visite' : 'une archive pour équilibrer la visite')
  const phrase = raisons.join(', ')
  return phrase.charAt(0).toUpperCase() + phrase.slice(1) + '.'
}

export function choisirOeuvresSansIA(d: DemandeVisite, oeuvres: Oeuvre[]): Oeuvre[] {
  const candidates = [...oeuvres].sort((a, b) => score(b, d) - score(a, d) || a.annee - b.annee)
  const choisies: Oeuvre[] = []
  let total = 0

  for (const o of candidates) {
    if (choisies.length >= 8) break
    if (total + o.dureeMin > d.duree) continue
    choisies.push(o)
    total += o.dureeMin
  }

  // The museum is about past AND future: make sure both are represented when possible.
  const aArchive = choisies.some((o) => !estSouvenir(o))
  const aSouvenir = choisies.some((o) => estSouvenir(o))
  if (choisies.length >= 2 && (!aArchive || !aSouvenir)) {
    const manquante = candidates.find((o) => estSouvenir(o) === aArchive && !choisies.includes(o))
    if (manquante) {
      // Replace the lowest-ranked pick if the swap still fits the time budget.
      const retiree = choisies[choisies.length - 1]
      if (total - retiree.dureeMin + manquante.dureeMin <= d.duree) {
        choisies[choisies.length - 1] = manquante
      }
    }
  }

  return choisies.sort(ordreDeVisite)
}

export function composerSansIA(
  d: DemandeVisite,
  oeuvres: Oeuvre[],
  raison: RaisonSansIA,
  dureeMs = 0,
): ParcoursResultat {
  const choisies = choisirOeuvresSansIA(d, oeuvres)
  const etapes: EtapeParcours[] = choisies.map((o) => ({
    oeuvreId: o.id,
    pourquoi: pourquoiSansIA(o, d),
    minutes: o.dureeMin,
  }))

  const incertitudes: string[] = []
  if (d.precision.trim()) {
    incertitudes.push("Votre précision écrite n'a pas été lue : sans IA, seules les cases cochées sont prises en compte.")
  }
  if (etapes.length === 0) {
    incertitudes.push('Aucune œuvre ne tient dans ce temps de visite. Choisissez une durée plus longue.')
  }

  return {
    mode: 'sans-ia',
    raisonSansIA: raison,
    titre: d.interets.length === 1 ? `L'essentiel : ${LIBELLES_INTERETS[d.interets[0]].toLowerCase()}` : "L'essentiel du musée",
    etapes,
    dureeTotale: etapes.reduce((t, e) => t + e.minutes, 0),
    dureeDemandee: d.duree,
    conseil: conseilAcces(d),
    confiance: d.precision.trim() ? 'moyenne' : 'elevee',
    incertitudes,
    horsCollection: [],
    horsSujet: false,
    appelsIA: 0,
    depuisCache: false,
    modele: null,
    dureeMs,
    donneesEnvoyees: null,
    jetons: null,
  }
}

/** Deterministic access tips, also appended to AI tours when the AI gives none. */
export function conseilAcces(d: DemandeVisite): string | null {
  const conseils: string[] = []
  if (d.besoins.includes('fauteuil')) conseils.push('Toutes les salles sont de plain-pied ou accessibles par une rampe douce.')
  if (d.besoins.includes('malvoyance')) conseils.push('Chaque notice peut être écoutée avec le bouton « Écouter la notice ».')
  if (d.besoins.includes('malentendance')) conseils.push('La salle des savoirs partagés est équipée d’une boucle magnétique.')
  if (d.besoins.includes('lecture-facile')) conseils.push('Chaque œuvre a une version « Lecture facile ».')
  return conseils.length ? conseils.join(' ') : null
}
