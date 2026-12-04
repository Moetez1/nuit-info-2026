/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */

import type { Salle, SalleId } from './types'

export const SALLES: Salle[] = [
  {
    id: 'ciel',
    nom: 'Le ciel ouvert',
    description: "Ce que l'on apprend en regardant au-delà de la Terre.",
    ordre: 1,
    acces: 'De plain-pied, bancs au centre.',
  },
  {
    id: 'corps',
    nom: 'Le corps réparé',
    description: 'Vaccins, gènes et soins : des maladies reculent.',
    ordre: 2,
    acces: 'De plain-pied, sièges devant chaque œuvre.',
  },
  {
    id: 'planete',
    nom: 'La planète soignée',
    description: 'Climat, énergie, eau et vivant : réparer ce qui était abîmé.',
    ordre: 3,
    acces: 'Rampe douce, sol podotactile.',
  },
  {
    id: 'savoirs',
    nom: 'Les savoirs partagés',
    description: 'Quand le savoir devient un bien commun.',
    ordre: 4,
    acces: 'De plain-pied, boucle pour appareils auditifs.',
  },
  {
    id: 'solidarite',
    nom: 'Les mains tendues',
    description: 'Collectifs, inventions du quotidien et hasards heureux.',
    ordre: 5,
    acces: 'De plain-pied, espace calme à la sortie.',
  },
]

export const SALLES_PAR_ID: Record<SalleId, Salle> = Object.fromEntries(
  SALLES.map((s) => [s.id, s]),
) as Record<SalleId, Salle>
