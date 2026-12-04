/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
export const ANNEE_PRESENT = 2026

export type SalleId = 'ciel' | 'corps' | 'planete' | 'savoirs' | 'solidarite'

export interface Salle {
  id: SalleId
  nom: string
  description: string
  ordre: number
  acces: string
}

export const ICONES = [
  'Atom', 'Dna', 'Syringe', 'Telescope', 'Rocket', 'Satellite', 'Orbit', 'Globe', 'Moon', 'Sun',
  'Leaf', 'Zap', 'Wind', 'Droplets', 'Waves', 'Sprout', 'TreePine', 'Recycle', 'HeartPulse',
  'Microscope', 'Brain', 'Hand', 'HandHeart', 'Users', 'Map', 'Languages', 'BookOpen', 'Cpu',
  'Clock', 'Binary', 'Puzzle', 'Accessibility', 'Ear', 'Eye', 'Fish', 'Mountain', 'Snowflake',
  'Factory', 'Building2', 'Sparkles', 'Shield', 'Pill', 'Bone', 'Baby', 'Lightbulb', 'Plane',
  'Bike', 'Wheat', 'Bird', 'Flame',
] as const

export type IconeNom = (typeof ICONES)[number]

export interface Source {
  titre: string
  url: string
}

export interface Oeuvre {
  id: string
  titre: string
  annee: number
  salle: SalleId
  accroche: string
  notice: string
  lectureFacile: string
  qui: string
  dureeMin: number
  enfants: boolean
  audioDescription: boolean
  tactile: boolean
  motsCles: string[]
  icone: IconeNom
  sources: Source[]
  nettete: number | null
}

export function estSouvenir(o: Pick<Oeuvre, 'annee'>): boolean {
  return o.annee > ANNEE_PRESENT
}
