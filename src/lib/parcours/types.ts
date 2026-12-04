/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import type { SalleId } from '../../data/types'

export const DUREES = [20, 45, 90] as const
export type Duree = (typeof DUREES)[number]

export const BESOINS = ['fauteuil', 'malvoyance', 'malentendance', 'enfants', 'lecture-facile'] as const
export type Besoin = (typeof BESOINS)[number]

export const PRECISION_MAX = 300

export const LIBELLES_DUREES: Record<Duree, string> = {
  20: '20 min',
  45: '45 min',
  90: '1 h 30',
}

export const LIBELLES_INTERETS: Record<SalleId, string> = {
  ciel: "L'espace",
  corps: 'La santé',
  planete: 'Le climat',
  savoirs: 'Les sciences',
  solidarite: 'La solidarité',
}

export const LIBELLES_BESOINS: Record<Besoin, string> = {
  fauteuil: 'Fauteuil roulant',
  malvoyance: 'Malvoyance',
  malentendance: 'Malentendance',
  enfants: 'Avec des enfants',
  'lecture-facile': 'Lecture facile',
}

export interface DemandeVisite {
  duree: Duree
  interets: SalleId[]
  besoins: Besoin[]
  precision: string
}

export type Confiance = 'elevee' | 'moyenne' | 'faible'

export const LIBELLES_CONFIANCE: Record<Confiance, string> = {
  elevee: 'élevée',
  moyenne: 'moyenne',
  faible: 'faible',
}

export type RaisonSansIA =
  | 'choix-visiteur'
  | 'cle-absente'
  | 'ia-indisponible'
  | 'delai-depasse'
  | 'quota'
  | 'refus'
  | 'reponse-invalide'
  | 'erreur'
  | 'hors-ligne'

export const EXPLICATIONS_SANS_IA: Record<RaisonSansIA, string> = {
  'choix-visiteur': 'Vous avez choisi de composer sans IA.',
  'cle-absente': "Le copilote IA n'est pas branché sur cette version du site.",
  'ia-indisponible': 'Le copilote IA fait une courte pause. Il revient dans une minute.',
  'delai-depasse': 'Le copilote IA a mis trop de temps. Les règles du musée ont pris le relais.',
  quota: 'Le copilote IA reçoit beaucoup de demandes. Réessayez dans quelques minutes.',
  refus: 'Le copilote IA a décliné cette demande.',
  'reponse-invalide': "La proposition du copilote IA n'était pas fiable. Elle a été écartée.",
  erreur: "Le copilote IA n'a pas pu répondre cette fois.",
  'hors-ligne': 'Pas de connexion. Votre appareil a composé la visite seul.',
}

export interface EtapeParcours {
  oeuvreId: string
  pourquoi: string
  minutes: number
}

export interface DonneesEnvoyees {
  duree: Duree
  interets: SalleId[]
  besoins: Besoin[]
  precision: string
  masques: string[]
}

export interface ParcoursResultat {
  mode: 'ia' | 'sans-ia'
  raisonSansIA: RaisonSansIA | null
  titre: string
  etapes: EtapeParcours[]
  dureeTotale: number
  dureeDemandee: Duree
  conseil: string | null
  confiance: Confiance
  incertitudes: string[]
  horsCollection: string[]
  horsSujet: boolean
  appelsIA: 0 | 1
  depuisCache: boolean
  modele: string | null
  dureeMs: number
  donneesEnvoyees: DonneesEnvoyees | null
  jetons: { entree: number; sortie: number } | null
}

export interface EtatSante {
  ia: 'disponible' | 'indisponible'
  raison: RaisonSansIA | null
  modele: string
  appelsIA: number
  appelsDepuisCache: number
}
