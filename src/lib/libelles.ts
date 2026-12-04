/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { estSouvenir, type Oeuvre } from '@/data/types'
import type { ParcoursResultat } from '@/lib/parcours/types'

export function statutOeuvre(o: Oeuvre): string {
  return estSouvenir(o)
    ? "Souvenir du futur, imaginé par l'équipe du musée. Aucune source ne peut encore le confirmer."
    : "Fait vérifié, sources à l'appui."
}

export function signalerHorsSujet(p: ParcoursResultat): boolean {
  return p.horsSujet && !p.incertitudes.some((t) => t.includes("autre chose qu'une visite"))
}
