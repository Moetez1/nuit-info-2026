import type { Salle, SalleId } from './types'

export const SALLES: Salle[] = [
  {
    id: 'ciel',
    nom: 'Le ciel ouvert',
    description: "Ce que nous avons appris en regardant plus loin que la Terre.",
    ordre: 1,
    acces: 'De plain-pied, bancs au centre de la salle.',
  },
  {
    id: 'corps',
    nom: 'Le corps réparé',
    description: 'Vaccins, gènes et soins : des maladies reculent.',
    ordre: 2,
    acces: 'De plain-pied, maquettes à toucher.',
  },
  {
    id: 'planete',
    nom: 'La planète soignée',
    description: 'Climat, énergie, eau et vivant : réparer ce que nous avions abîmé.',
    ordre: 3,
    acces: 'Rampe douce, sol podotactile.',
  },
  {
    id: 'savoirs',
    nom: 'Les savoirs partagés',
    description: 'Quand la connaissance devient un bien commun.',
    ordre: 4,
    acces: 'De plain-pied, boucle magnétique pour appareils auditifs.',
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
