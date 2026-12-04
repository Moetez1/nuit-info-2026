/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import type { Oeuvre } from '../../data/types'
import { choisirOeuvresSansIA, conseilAcces, ordreDeVisite } from './sans-ia'
import type { Confiance, DemandeVisite, EtapeParcours } from './types'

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
export const TOLERANCE_DUREE = 1.1

function couper(texte: string, max: number): string {
  const t = texte.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const debut = t.slice(0, max - 1)
  const espace = debut.lastIndexOf(' ')
  const coupe = espace > max * 0.6 ? debut.slice(0, espace) : debut
  return coupe.replace(/[\s,;:.!?-]+$/u, '') + '.'
}

export function nettoyerTexteIA(texte: string): string {
  return texte
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/<\/?[a-z_]+>/gi, '')
    .replace(/\u00AB\s*/g, '"')
    .replace(/\s*\u00BB/g, '"')
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, '$1-$2')
    .replace(/\s*[\u2013\u2014]\s*/g, ', ')
    .replace(/\u2026/g, '.')
    .replace(/\s+/g, ' ')
    .replace(/^[,\s]+/, '')
    .trim()
}

export function premierePhrase(texte: string): string {
  const t = nettoyerTexteIA(texte)
  const m = t.match(/^.+?[.!?\u2026](?=\s|$)/u)
  return m ? m[0] : t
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
  const incertitudes = sortie.incertitudes.map((t) => couper(nettoyerTexteIA(t), 220)).filter(Boolean).slice(0, 3)
  let confiance = sortie.confiance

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
    incertitudes.push(inconnues > 1 ? `${inconnues} étapes proposées par l'IA n'existent pas dans la collection. Elles ont été retirées.` : "Une étape proposée par l'IA n'existe pas dans la collection. Elle a été retirée.")
    confiance = abaisser(confiance, 'faible')
  }

  let etapes: EtapeParcours[] = proposees.slice(0, MAX_ETAPES).map((e) => ({
    oeuvreId: e.oeuvreId,
    pourquoi: couper(premierePhrase(e.pourquoi), 200),
    minutes: parId.get(e.oeuvreId)!.dureeMin,
  }))

  if (etapes.length === 0) {
    etapes = choisirOeuvresSansIA(demande, oeuvres).map((o) => ({
      oeuvreId: o.id,
      pourquoi: "Ajoutée par les règles du musée, faute de proposition de l'IA.",
      minutes: o.dureeMin,
    }))
    incertitudes.push("L'IA n'a proposé aucune œuvre : le parcours a été complété par les règles du musée.")
    confiance = abaisser(confiance, 'faible')
  }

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
      `L'IA proposait ${avant} minutes de visite : ${retirees > 1 ? `${retirees} étapes retirées` : '1 étape retirée'} pour tenir dans vos ${demande.duree} minutes.`,
    )
  }

  etapes.sort((a, b) => ordreDeVisite(parId.get(a.oeuvreId)!, parId.get(b.oeuvreId)!))

  if (demande.besoins.includes('malvoyance')) {
    const sansAudio = etapes.filter((e) => !parId.get(e.oeuvreId)!.audioDescription).length
    if (sansAudio > 0) {
      incertitudes.push(
        sansAudio > 1
          ? `${sansAudio} étapes sans audio-description. Votre appareil peut lire la notice à voix haute.`
          : '1 étape sans audio-description. Votre appareil peut lire la notice à voix haute.',
      )
    }
  }
  if (demande.besoins.includes('enfants')) {
    const pasEnfants = etapes.filter((e) => !parId.get(e.oeuvreId)!.enfants).length
    if (pasEnfants > 0) {
      incertitudes.push(
        pasEnfants > 1
          ? `${pasEnfants} étapes ne sont pas prévues pour les enfants.`
          : "1 étape n'est pas prévue pour les enfants.",
      )
    }
  }

  const horsCollection = sortie.horsCollection.map((t) => couper(nettoyerTexteIA(t), 120)).filter(Boolean).slice(0, 3)
  if (horsCollection.length > 0 || sortie.horsSujet) confiance = abaisser(confiance, 'moyenne')

  const conseilIA = sortie.conseil ? couper(sortie.conseil, 300) : null

  return {
    titre: couper(nettoyerTexteIA(sortie.titre) || 'Votre visite', 80),
    etapes,
    dureeTotale: total,
    conseil: conseilIA ?? conseilAcces(demande),
    confiance,
    incertitudes: incertitudes.slice(0, 5),
    horsCollection,
    horsSujet: sortie.horsSujet,
  }
}
