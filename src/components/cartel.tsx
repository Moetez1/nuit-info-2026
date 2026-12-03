import { Link } from 'wouter'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir, type Oeuvre } from '@/data/types'
import { cn } from '@/lib/utils'

/** Wording shared by every place that states whether an exhibit is fact or fiction. */
export function statutOeuvre(o: Oeuvre): string {
  return estSouvenir(o)
    ? `Souvenir du futur, une fiction. Netteté du souvenir : ${o.nettete ?? 0} %.`
    : 'Archive vérifiée.'
}

/** A museum label: year, title, hook, room. Used on the timeline and in rooms. */
export function Cartel({ oeuvre, afficherSalle = true }: { oeuvre: Oeuvre; afficherSalle?: boolean }) {
  const souvenir = estSouvenir(oeuvre)
  return (
    <article
      className={cn(
        'grid grid-cols-[4.5rem_1fr] gap-x-4 border-l-2 py-1 pl-4 sm:grid-cols-[8.5rem_1fr] sm:gap-x-8 sm:pl-6',
        souvenir ? 'border-dashed border-brume' : 'border-encre',
      )}
    >
      <p className={cn('chiffres-frise pt-1 text-[1.75rem] sm:text-[3rem]', souvenir ? 'chiffres-contour' : 'text-encre')}>
        <span className="sr-only">Année </span>
        {oeuvre.annee}
      </p>
      <div className="min-w-0 space-y-1.5">
        <h3 className="text-lg leading-snug font-semibold sm:text-xl" style={{ fontStretch: '105%' }}>
          <Link href={`/oeuvres/${oeuvre.id}`} className="text-encre underline decoration-trait underline-offset-4 hover:decoration-klein">
            {oeuvre.titre}
          </Link>
        </h3>
        <p className="max-w-[60ch] text-[0.9875rem] text-encre/90">{oeuvre.accroche}</p>
        <p className="text-sm text-brume">
          {afficherSalle && <>Salle « {SALLES_PAR_ID[oeuvre.salle].nom} ». </>}
          {statutOeuvre(oeuvre)}
        </p>
      </div>
    </article>
  )
}
