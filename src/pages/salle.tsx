/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Link } from 'wouter'
import { CarteOeuvre } from '@/components/carte-oeuvre'
import { Embleme } from '@/components/embleme/embleme'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES, SALLES_PAR_ID } from '@/data/salles'
import type { SalleId } from '@/data/types'
import { useTitre } from '@/lib/navigation'
import { PALETTES_SALLES } from '@/lib/palettes'
import Introuvable from './introuvable'

export default function PageSalle({ id }: { id: string }) {
  const salle = SALLES_PAR_ID[id as SalleId]
  useTitre(salle?.nom ?? 'Salle introuvable')
  if (!salle) return <Introuvable />

  const palette = PALETTES_SALLES[salle.id]
  const oeuvres = OEUVRES.filter((o) => o.salle === salle.id).sort((a, b) => a.annee - b.annee)
  const precedente = SALLES.find((s) => s.ordre === salle.ordre - 1)
  const suivante = SALLES.find((s) => s.ordre === salle.ordre + 1)

  return (
    <div className="contenu pt-28 sm:pt-36">
      <nav aria-label="Fil d'Ariane" className="text-sm text-texte-2">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="lien text-texte-2">
              Accueil
            </Link>
            <span aria-hidden="true"> / </span>
          </li>
          <li aria-current="page">{salle.nom}</li>
        </ol>
      </nav>

      <header className="mt-14 grid gap-10 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl">
          <p className="flex items-center gap-4 text-sm tracking-[0.2em] text-texte-2 uppercase">
            <span aria-hidden="true" className="h-[3px] w-10" style={{ background: palette.principale }} />
            Salle {salle.ordre} sur {SALLES.length}
          </p>
          <h1 id="titre-page" tabIndex={-1} className="titre-large mt-6 text-[2.75rem] leading-[0.95] outline-none sm:text-[5rem]">
            {salle.nom}
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-texte-2">{salle.description}</p>
          <p className="mt-4 text-[0.9375rem] text-texte-2">Accès : {salle.acces}</p>
        </div>
        <div aria-hidden="true" className="flex gap-2">
          {oeuvres.map((o) => (
            <Embleme key={o.id} id={o.id} taille={44} anime />
          ))}
        </div>
      </header>

      <section aria-labelledby="titre-oeuvres-salle" className="mt-24 sm:mt-32">
        <h2 id="titre-oeuvres-salle" className="border-t border-ligne pt-6 text-sm text-texte-2">
          {oeuvres.length} œuvres, de {oeuvres[0]?.annee} à {oeuvres[oeuvres.length - 1]?.annee}
        </h2>
        <ol className="mt-12 grid gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
          {oeuvres.map((o) => (
            <li key={o.id}>
              <CarteOeuvre oeuvre={o} afficherSalle={false} />
            </li>
          ))}
        </ol>
      </section>

      <nav aria-label="Salles voisines" className="mt-40 grid gap-px border-y border-ligne sm:grid-cols-2">
        {precedente ? (
          <Link href={`/salles/${precedente.id}`} className="ligne-voisine py-10 no-underline" style={{ ['--teinte' as string]: PALETTES_SALLES[precedente.id].principale }}>
            <span className="block text-sm text-texte-2">Salle précédente</span>
            <span className="titre-large mt-3 block text-[1.75rem] leading-none text-texte sm:text-[2.25rem]">{precedente.nom}</span>
          </Link>
        ) : (
          <span />
        )}
        {suivante && (
          <Link href={`/salles/${suivante.id}`} className="ligne-voisine py-10 no-underline sm:text-right" style={{ ['--teinte' as string]: PALETTES_SALLES[suivante.id].principale }}>
            <span className="block text-sm text-texte-2">Salle suivante</span>
            <span className="titre-large mt-3 block text-[1.75rem] leading-none text-texte sm:text-[2.25rem]">{suivante.nom}</span>
          </Link>
        )}
      </nav>
    </div>
  )
}
