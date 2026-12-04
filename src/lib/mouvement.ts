/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useSyncExternalStore } from 'react'

const CLE = 'musee-2046:mouvement'
const abonnes = new Set<() => void>()

function systemeReduit(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function lire(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const v = window.localStorage.getItem(CLE)
    if (v === 'non') return false
    if (v === 'oui') return true
  } catch {
    return !systemeReduit()
  }
  return !systemeReduit()
}

export function mouvementActif(): boolean {
  return lire()
}

function appliquer(actif: boolean) {
  document.documentElement.dataset.mouvement = actif ? 'oui' : 'non'
}

if (typeof document !== 'undefined') appliquer(lire())

export function definirMouvement(actif: boolean) {
  try {
    window.localStorage.setItem(CLE, actif ? 'oui' : 'non')
  } catch {
    return
  }
  appliquer(actif)
  abonnes.forEach((f) => f())
}

function abonner(f: () => void) {
  abonnes.add(f)
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  media.addEventListener('change', f)
  window.addEventListener('storage', f)
  return () => {
    abonnes.delete(f)
    media.removeEventListener('change', f)
    window.removeEventListener('storage', f)
  }
}

export function useMouvement(): boolean {
  return useSyncExternalStore(abonner, lire, () => true)
}
