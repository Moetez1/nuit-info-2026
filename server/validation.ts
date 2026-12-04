/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { z } from 'zod'
import { BESOINS, DUREES, PRECISION_MAX, type DemandeVisite } from '../src/lib/parcours/types'

const SALLE_IDS = ['ciel', 'corps', 'planete', 'savoirs', 'solidarite'] as const

export const SchemaDemande = z
  .object({
    duree: z.union(DUREES.map((d) => z.literal(d)) as [z.ZodLiteral<20>, z.ZodLiteral<45>, z.ZodLiteral<90>]),
    interets: z.array(z.enum(SALLE_IDS)).max(SALLE_IDS.length),
    besoins: z.array(z.enum(BESOINS)).max(BESOINS.length),
    precision: z.string().max(PRECISION_MAX),
    sansIA: z.boolean().optional(),
  })
  .strict()

export type DemandeEntrante = z.infer<typeof SchemaDemande>

export function normaliser(d: DemandeEntrante): DemandeVisite {
  return {
    duree: d.duree,
    interets: [...new Set(d.interets)].sort(),
    besoins: [...new Set(d.besoins)].sort(),
    precision: d.precision,
  }
}
