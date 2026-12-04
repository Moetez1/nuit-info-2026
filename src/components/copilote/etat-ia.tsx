/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { LoaderCircle } from 'lucide-react'
import { EXPLICATIONS_SANS_IA, type EtatSante } from '@/lib/parcours/types'
import { cn } from '@/lib/utils'
import { nomModele } from './format'

export function EtatIA({ etat, charge }: { etat: EtatSante | null; charge: boolean }) {
  if (!charge) {
    return (
      <p className="flex items-center gap-2 text-sm text-texte-2">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        Connexion au copilote
      </p>
    )
  }
  const dispo = etat?.ia === 'disponible'
  return (
    <p className={cn('flex items-start gap-2 text-sm', dispo ? 'text-succes' : 'text-incertain')}>
      <span aria-hidden="true" className={cn('mt-1.5 size-2 shrink-0 rounded-full', dispo ? 'bg-succes' : 'bg-incertain')} />
      <span>
        {dispo
          ? `Copilote IA en ligne en ce moment. Modèle ${nomModele(etat?.modele)}.`
          : `En ce moment, les règles du musée composent la visite. ${etat?.raison ? EXPLICATIONS_SANS_IA[etat.raison] : "Le copilote IA n'est pas joignable."}`}
      </span>
    </p>
  )
}
