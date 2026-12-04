/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Fragment } from 'react'
import { Link } from 'wouter'
import { PhotoOeuvre } from '@/components/photo-oeuvre'
import { SALLES_PAR_ID } from '@/data/salles'
import { ANNEE_PRESENT, estSouvenir, type Oeuvre } from '@/data/types'
import { paletteDe } from '@/lib/palettes'

export function CarteOeuvre({ oeuvre, afficherSalle = true }: { oeuvre: Oeuvre; afficherSalle?: boolean }) {
  const palette = paletteDe(oeuvre.id)
  const souvenir = estSouvenir(oeuvre)
  return (
    <article className="carte-oeuvre relative">
      <PhotoOeuvre oeuvre={oeuvre} className="aspect-[16/10] rounded-lg" />
      <div className="mt-5">
        <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-texte-2">
          <span className="chiffres text-[1.6rem]" style={souvenir ? { WebkitTextStroke: `1px ${palette.principale}`, color: 'transparent' } : { color: palette.principale }}>
            <span className="sr-only">Année </span>
            {oeuvre.annee}
          </span>
          {afficherSalle && <span>{SALLES_PAR_ID[oeuvre.salle].nom}</span>}
        </p>
        <h3 className="mt-2 text-xl leading-snug font-semibold text-balance">
          <Link href={`/oeuvres/${oeuvre.id}`} className="text-texte no-underline after:absolute after:inset-0 after:content-[''] hover:text-accent focus-visible:text-accent">
            {oeuvre.titre}
          </Link>
        </h3>
        <p className="mt-2 max-w-[48ch] text-[0.9375rem] leading-relaxed text-texte-2">{oeuvre.accroche}</p>
      </div>
    </article>
  )
}

export function ListeOeuvres({ oeuvres, afficherSalle = true, className }: { oeuvres: Oeuvre[]; afficherSalle?: boolean; className?: string }) {
  return (
    <ol className={className}>
      {oeuvres.map((o, i) => (
        <Fragment key={o.id}>
          {estSouvenir(o) && !estSouvenir(oeuvres[i - 1] ?? o) && (
            <li className="col-span-full py-4">
              <div className="flex flex-col gap-4 text-accent sm:flex-row sm:items-center sm:gap-6">
                <span className="hidden h-px flex-1 bg-accent/60 sm:block" aria-hidden="true" />
                <p className="font-semibold sm:text-center">{ANNEE_PRESENT}, aujourd'hui. Après : souvenirs du futur.</p>
                <span className="h-px border-t border-dashed border-accent/60 sm:flex-1" aria-hidden="true" />
              </div>
            </li>
          )}
          <li>
            <CarteOeuvre oeuvre={o} afficherSalle={afficherSalle} />
          </li>
        </Fragment>
      ))}
    </ol>
  )
}
