// Deterministic checks applied to every AI answer before it reaches the visitor.
// The AI proposes; these rules decide what is shown.
import type { Oeuvre } from '../../data/types'
import { choisirOeuvresSansIA, conseilAcces, ordreDeVisite } from './sans-ia'
import type { Confiance, DemandeVisite, EtapeParcours } from './types'

/** Raw answer from the model (already schema-validated). */
export interface SortieBrute {
  titre: string
  etapes: { oeuvreId: string; pourquoi: string }[]
  conseil: string | null
  confiance: Confiance
  incertitudes: string[]
  horsCollection: string[]
  horsSujet: boolean
}

export interface SortieVerifiee {
  titre: string
  etapes: EtapeParcours[]
  dureeTotale: number
  conseil: string | null
  confiance: Confiance
  incertitudes: string[]
  horsCollection: string[]
  horsSujet: boolean
}

export const MAX_ETAPES = 8
/** Small tolerance: a 45-minute visit may run to 49 minutes, not more. */
export const TOLERANCE_DUREE = 1.1

function couper(texte: string, max: number): string {
  const t = texte.replace(/\s+/g, ' ').trim()
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + '…'
}

const ORDRE_CONFIANCE: Confiance[] = ['elevee', 'moyenne', 'faible']
function abaisser(c: Confiance, vers: Confiance): Confiance {
  return ORDRE_CONFIANCE.indexOf(vers) > ORDRE_CONFIANCE.indexOf(c) ? vers : c
}

export function appliquerGardeFous(
  sortie: SortieBrute,
  demande: DemandeVisite,
  oeuvres: Oeuvre[],
): SortieVerifiee {
  const parId = new Map(oeuvres.map((o) => [o.id, o]))
  const incertitudes = sortie.incertitudes.map((t) => couper(t, 220)).filter(Boolean).slice(0, 3)
  let confiance = sortie.confiance

  // 1. Only real exhibits, each once. (The JSON schema already restricts ids; this is defence in depth.)
  const vues = new Set<string>()
  let inconnues = 0
  const proposees = sortie.etapes.filter((e) => {
    if (!parId.has(e.oeuvreId)) {
      inconnues++
      return false
    }
    if (vues.has(e.oeuvreId)) return false
    vues.add(e.oeuvreId)
    return true
  })
  if (inconnues > 0) {
    incertitudes.push(`${inconnues} étape(s) proposée(s) par l'IA n'existent pas dans la collection et ont été retirées.`)
    confiance = abaisser(confiance, 'faible')
  }

  let etapes: EtapeParcours[] = proposees.slice(0, MAX_ETAPES).map((e) => ({
    oeuvreId: e.oeuvreId,
    pourquoi: couper(e.pourquoi, 240),
    minutes: parId.get(e.oeuvreId)!.dureeMin,
  }))

  // 2. Empty answer: fall back to the rule-based selection so the visitor still gets a visit.
  if (etapes.length === 0) {
    etapes = choisirOeuvresSansIA(demande, oeuvres).map((o) => ({
      oeuvreId: o.id,
      pourquoi: 'Ajoutée par les règles du musée, faute de proposition de l’IA.',
      minutes: o.dureeMin,
    }))
    incertitudes.push("L'IA n'a proposé aucune œuvre : le parcours a été complété par les règles du musée.")
    confiance = abaisser(confiance, 'faible')
  }

  // 3. Respect the visitor's time. Durations come from the catalog, never from the AI.
  const limite = Math.floor(demande.duree * TOLERANCE_DUREE)
  let total = etapes.reduce((t, e) => t + e.minutes, 0)
  const avant = total
  let retirees = 0
  while (total > limite && etapes.length > 1) {
    const derniere = etapes.pop()!
    total -= derniere.minutes
    retirees++
  }
  if (retirees > 0) {
    incertitudes.push(
      `L'IA proposait ${avant} minutes de visite : ${retirees} étape(s) retirée(s) pour tenir dans vos ${demande.duree} minutes.`,
    )
  }

  // 4. Walkable order: rooms in museum order, no going back.
  etapes.sort((a, b) => ordreDeVisite(parId.get(a.oeuvreId)!, parId.get(b.oeuvreId)!))

  // 5. Check accessibility needs against the catalog.
  if (demande.besoins.includes('malvoyance')) {
    const sansAudio = etapes.filter((e) => !parId.get(e.oeuvreId)!.audioDescription).length
    if (sansAudio > 0) {
      incertitudes.push(
        `${sansAudio} étape(s) n'ont pas d'audio-description : la notice peut être lue à voix haute par votre appareil.`,
      )
    }
  }
  if (demande.besoins.includes('enfants')) {
    const pasEnfants = etapes.filter((e) => !parId.get(e.oeuvreId)!.enfants).length
    if (pasEnfants > 0) {
      incertitudes.push(`${pasEnfants} étape(s) ne sont pas signalées comme adaptées aux enfants.`)
    }
  }

  const horsCollection = sortie.horsCollection.map((t) => couper(t, 120)).filter(Boolean).slice(0, 3)
  if (horsCollection.length > 0 || sortie.horsSujet) confiance = abaisser(confiance, 'moyenne')

  const conseilIA = sortie.conseil ? couper(sortie.conseil, 300) : null

  return {
    titre: couper(sortie.titre || 'Votre visite', 80),
    etapes,
    dureeTotale: total,
    conseil: conseilIA ?? conseilAcces(demande),
    confiance,
    incertitudes: incertitudes.slice(0, 5),
    horsCollection,
    horsSujet: sortie.horsSujet,
  }
}
