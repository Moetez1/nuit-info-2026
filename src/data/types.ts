// Shared data model for the museum. Used by the frontend AND the copilot server.

export const ANNEE_PRESENT = 2026

export type SalleId = 'ciel' | 'corps' | 'planete' | 'savoirs' | 'solidarite'

export interface Salle {
  id: SalleId
  nom: string
  /** One short sentence shown under the room name. */
  description: string
  /** Order of the rooms along the visit path (1 = entrance). */
  ordre: number
  /** Short practical access note for the room. */
  acces: string
}

/**
 * Allowed icon names (lucide-react). Keep in sync with src/components/oeuvre-icone.tsx.
 */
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
  /** Stable kebab-case slug, e.g. "image-trou-noir". Used in URLs and by the copilot. */
  id: string
  /** Exhibit title, max ~60 characters. */
  titre: string
  /** Year of the achievement, 2006 to 2046. <= 2026 means verified archive, > 2026 means "souvenir du futur" (fiction). */
  annee: number
  salle: SalleId
  /** One sentence hook, max ~140 characters. */
  accroche: string
  /** Museum label text (cartel): 2 to 3 short paragraphs separated by a blank line, 80 to 140 words total. */
  notice: string
  /** Easy-to-read version (FALC): 2 to 3 very short, simple sentences. */
  lectureFacile: string
  /** Who made it happen (people, collective, institution, or "un hasard heureux"). */
  qui: string
  /** Recommended time in front of the exhibit, in minutes (3 to 10). */
  dureeMin: number
  /** Engaging for children aged 6 to 12. */
  enfants: boolean
  /** An audio description is available. */
  audioDescription: boolean
  /** A tactile replica or model can be touched. */
  tactile: boolean
  /** 3 to 6 lowercase French keywords used for matching visitor interests. */
  motsCles: string[]
  icone: IconeNom
  /** Archives only: 1 or 2 reputable sources (verified URLs). Empty for souvenirs du futur. */
  sources: Source[]
  /** Souvenirs du futur only: how clear the memory still is, 15 to 90 (%). Decreases further from 2026. Null for archives. */
  nettete: number | null
}

export function estSouvenir(o: Pick<Oeuvre, 'annee'>): boolean {
  return o.annee > ANNEE_PRESENT
}
