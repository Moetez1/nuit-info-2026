import { CircleCheck, CircleSlash, LoaderCircle } from 'lucide-react'
import { EXPLICATIONS_SANS_IA, type EtatSante } from '@/lib/parcours/types'
import { nomModele } from './format'

/** Tells the visitor, before they ask, whether the AI is available. */
export function EtatIA({ etat, charge }: { etat: EtatSante | null; charge: boolean }) {
  if (!charge) {
    return (
      <p className="flex items-center gap-2 text-sm text-brume">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        Vérification du copilote…
      </p>
    )
  }
  if (etat?.ia === 'disponible') {
    return (
      <p className="flex items-center gap-2 text-sm text-succes">
        <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
        Copilote IA disponible ({nomModele(etat.modele)}).
      </p>
    )
  }
  const explication = etat?.raison
    ? EXPLICATIONS_SANS_IA[etat.raison]
    : 'Le serveur du musée ne répond pas.'
  return (
    <p className="flex items-start gap-2 text-sm text-incertain">
      <CircleSlash aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        Mode sans IA. {explication} Vous pouvez quand même composer votre visite avec les règles du musée.
      </span>
    </p>
  )
}
