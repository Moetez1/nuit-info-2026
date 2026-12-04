/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { OEUVRES } from '@/data/oeuvres'
import { paletteOeuvre, PALETTES_SALLES, type Palette } from './couleurs'

const RANGS = new Map<string, { rang: number; total: number }>()
for (const salle of new Set(OEUVRES.map((o) => o.salle))) {
  const liste = OEUVRES.filter((o) => o.salle === salle).sort((a, b) => a.annee - b.annee)
  liste.forEach((o, rang) => RANGS.set(o.id, { rang, total: liste.length }))
}

export function paletteDe(id: string): Palette {
  const o = OEUVRES.find((x) => x.id === id)
  if (!o) return PALETTES_SALLES.ciel
  const r = RANGS.get(id) ?? { rang: 0, total: 1 }
  return paletteOeuvre(id, o.salle, r.rang, r.total)
}

export { PALETTES_SALLES }
