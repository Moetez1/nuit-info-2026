/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useSyncExternalStore } from 'react'

let annee: number | null = null
const abonnes = new Set<() => void>()

export function publierAnnee(valeur: number | null) {
  if (valeur === annee) return
  annee = valeur
  abonnes.forEach((f) => f())
}

function abonner(f: () => void) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

export function useAnnee(): number | null {
  return useSyncExternalStore(
    abonner,
    () => annee,
    () => null,
  )
}
