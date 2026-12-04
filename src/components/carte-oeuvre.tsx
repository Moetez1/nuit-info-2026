/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Link } from 'wouter'
import { PhotoOeuvre } from '@/components/photo-oeuvre'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir, type Oeuvre } from '@/data/types'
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
          <span>{souvenir ? 'Souvenir du futur' : 'Fait vérifié'}</span>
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
