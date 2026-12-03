// Types shared by the browser and the copilot server. Relative imports only:
// this folder is bundled into the Vercel function too.
import type { SalleId } from '../../data/types'

export const DUREES = [20, 45, 90] as const
export type Duree = (typeof DUREES)[number]

export const BESOINS = ['fauteuil', 'malvoyance', 'malentendance', 'enfants', 'lecture-facile'] as const
export type Besoin = (typeof BESOINS)[number]

export const PRECISION_MAX = 300

export const LIBELLES_DUREES: Record<Duree, string> = {
  20: '20 minutes',
  45: '45 minutes',
  90: '1 h 30',
}

export const LIBELLES_INTERETS: Record<SalleId, string> = {
  ciel: "L'espace",
  corps: 'La santé',
  planete: "Le climat et l'énergie",
  savoirs: 'Les sciences et le numérique',
  solidarite: 'Les gestes solidaires',
}

export const LIBELLES_BESOINS: Record<Besoin, string> = {
  fauteuil: 'Je me déplace en fauteuil',
  malvoyance: 'Je vois mal ou pas du tout',
  malentendance: "J'entends mal ou pas du tout",
  enfants: 'Je viens avec des enfants',
  'lecture-facile': 'Je préfère des textes faciles à lire',
}

export interface DemandeVisite {
  duree: Duree
  interets: SalleId[]
  besoins: Besoin[]
  /** Free text, max PRECISION_MAX characters. Personal data is masked before it reaches the AI. */
  precision: string
}

export type Confiance = 'elevee' | 'moyenne' | 'faible'

export const LIBELLES_CONFIANCE: Record<Confiance, string> = {
  elevee: 'élevée',
  moyenne: 'moyenne',
  faible: 'faible',
}

/** Why a tour was composed without AI. */
export type RaisonSansIA =
  | 'choix-visiteur'
  | 'cle-absente'
  | 'ia-indisponible'
  | 'delai-depasse'
  | 'quota'
  | 'refus'
  | 'erreur'
  | 'hors-ligne'

export const EXPLICATIONS_SANS_IA: Record<RaisonSansIA, string> = {
  'choix-visiteur': 'Vous avez choisi de composer votre visite sans IA.',
  'cle-absente': "Le copilote IA n'est pas configuré sur ce serveur.",
  'ia-indisponible': "Le copilote IA est momentanément indisponible après plusieurs erreurs. Il sera réessayé dans une minute.",
  'delai-depasse': "Le copilote IA n'a pas répondu à temps.",
  quota: 'Trop de demandes ont été envoyées au copilote IA. Réessayez dans quelques minutes.',
  refus: 'Le modèle a refusé de traiter cette demande.',
  erreur: "Le copilote IA a rencontré une erreur.",
  'hors-ligne': "Le serveur du musée est injoignable : votre appareil a composé la visite lui-même.",
}

export interface EtapeParcours {
  oeuvreId: string
  /** One sentence: why this exhibit for this visitor. */
  pourquoi: string
  /** Recommended minutes, taken from the catalog (never from the AI). */
  minutes: number
}

/** Exactly what left the visitor's device for the AI (transparency). */
export interface DonneesEnvoyees {
  duree: Duree
  interets: SalleId[]
  besoins: Besoin[]
  /** Free text after masking, or "" if none. */
  precision: string
  /** Kinds of personal data that were masked, e.g. ["adresse e-mail"]. */
  masques: string[]
}

export interface ParcoursResultat {
  mode: 'ia' | 'sans-ia'
  raisonSansIA: RaisonSansIA | null
  titre: string
  etapes: EtapeParcours[]
  dureeTotale: number
  dureeDemandee: Duree
  /** Practical or accessibility tip, or null. */
  conseil: string | null
  confiance: Confiance
  /** Things the copilot is not sure about or could not do, written for the visitor. */
  incertitudes: string[]
  /** Things the visitor asked for that the museum does not exhibit. */
  horsCollection: string[]
  /** The request was not about visiting the museum (or tried to change the copilot's rules). */
  horsSujet: boolean
  appelsIA: 0 | 1
  depuisCache: boolean
  /** Model that answered, or null without AI. */
  modele: string | null
  dureeMs: number
  /** What was sent to the AI. Null when nothing was sent. */
  donneesEnvoyees: DonneesEnvoyees | null
  /** Tokens used by the AI call (sobriety indicator). Null without AI or from cache. */
  jetons: { entree: number; sortie: number } | null
}

export interface EtatSante {
  ia: 'disponible' | 'indisponible'
  raison: RaisonSansIA | null
  modele: string
  effort: string
  /** AI calls made by this server instance since it started. */
  appelsIA: number
  appelsDepuisCache: number
}
