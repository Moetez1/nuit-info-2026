/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useSyncExternalStore } from 'react'
import type { ParcoursResultat } from '@/lib/parcours/types'

const CLE = 'musee-2046:visite'
const EVENEMENT = 'musee-2046:visite-modifiee'

let instantane: ParcoursResultat | null = null
let brutInstantane: string | null = null

function lire(): ParcoursResultat | null {
  let brut: string | null = null
  try {
    brut = sessionStorage.getItem(CLE)
  } catch {
    return null
  }
  if (brut !== brutInstantane) {
    brutInstantane = brut
    try {
      instantane = brut ? (JSON.parse(brut) as ParcoursResultat) : null
    } catch {
      instantane = null
    }
  }
  return instantane
}

export function enregistrerVisite(p: ParcoursResultat | null): void {
  try {
    if (p) sessionStorage.setItem(CLE, JSON.stringify(p))
    else sessionStorage.removeItem(CLE)
  } catch {
  }
  window.dispatchEvent(new Event(EVENEMENT))
}

function abonner(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT, rappel)
  window.addEventListener('storage', rappel)
  return () => {
    window.removeEventListener(EVENEMENT, rappel)
    window.removeEventListener('storage', rappel)
  }
}

export function useVisite(): ParcoursResultat | null {
  return useSyncExternalStore(abonner, lire, () => null)
}
