import { Link } from 'wouter'
import { Cartel } from '@/components/cartel'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES, SALLES_PAR_ID } from '@/data/salles'
import type { SalleId } from '@/data/types'
import { useTitre } from '@/lib/navigation'
import Introuvable from './introuvable'

export default function PageSalle({ id }: { id: string }) {
  const salle = SALLES_PAR_ID[id as SalleId]
  useTitre(salle?.nom ?? 'Salle introuvable')
  if (!salle) return <Introuvable />

  const oeuvres = OEUVRES.filter((o) => o.salle === salle.id)
  const precedente = SALLES.find((s) => s.ordre === salle.ordre - 1)
  const suivante = SALLES.find((s) => s.ordre === salle.ordre + 1)

  return (
    <div className="contenu pt-10 sm:pt-14">
      <nav aria-label="Fil d'Ariane" className="text-sm text-brume">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="lien-discret text-brume">
              Accueil
            </Link>
            <span aria-hidden="true"> / </span>
          </li>
          <li aria-current="page">{salle.nom}</li>
        </ol>
      </nav>

      <header className="mt-6 max-w-3xl space-y-3">
        <p className="text-brume">
          Salle {salle.ordre} sur {SALLES.length}
        </p>
        <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] leading-tight outline-none sm:text-[3.25rem]">
          {salle.nom}
        </h1>
        <p className="text-lg">{salle.description}</p>
        <p className="text-[0.9375rem] text-brume">Accès : {salle.acces}</p>
      </header>

      <ol className="mt-12 space-y-8">
        {oeuvres.map((o) => (
          <li key={o.id}>
            <Cartel oeuvre={o} afficherSalle={false} />
          </li>
        ))}
      </ol>

      <nav aria-label="Salles voisines" className="mt-16 flex flex-wrap justify-between gap-4 border-t border-trait pt-6">
        {precedente ? (
          <Link href={`/salles/${precedente.id}`} className="lien-discret text-encre">
            Salle précédente : {precedente.nom}
          </Link>
        ) : (
          <span />
        )}
        {suivante && (
          <Link href={`/salles/${suivante.id}`} className="lien-discret text-encre">
            Salle suivante : {suivante.nom}
          </Link>
        )}
      </nav>
    </div>
  )
}
