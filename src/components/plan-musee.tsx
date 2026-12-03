import { Link } from 'wouter'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES } from '@/data/salles'

/** The five rooms in visiting order, drawn like a floor plan of rooms opening onto each other. */
export function PlanMusee() {
  return (
    <ol className="grid border-2 border-encre bg-vitrine sm:grid-cols-5">
      {SALLES.map((salle, i) => {
        const oeuvres = OEUVRES.filter((o) => o.salle === salle.id)
        const annees = oeuvres.map((o) => o.annee)
        return (
          <li
            key={salle.id}
            className="group relative flex flex-col gap-2 border-encre p-5 not-last:border-b-2 focus-within:bg-platre hover:bg-platre sm:not-last:border-r-2 sm:not-last:border-b-0"
          >
            <span className="text-sm text-brume">Salle {salle.ordre}</span>
            <h3 className="text-lg leading-tight font-bold" style={{ fontStretch: '108%' }}>
              {/* The link covers the whole room (::after), but its name stays short for screen readers. */}
              <Link
                href={`/salles/${salle.id}`}
                className="text-encre no-underline group-hover:underline after:absolute after:inset-0 after:content-['']"
              >
                {salle.nom}
              </Link>
            </h3>
            <p className="text-[0.9375rem] text-encre/85">{salle.description}</p>
            <p className="mt-auto pt-2 text-sm text-brume">
              {oeuvres.length} œuvres, de {Math.min(...annees)} à {Math.max(...annees)}
            </p>
            {/* A doorway into the next room. */}
            {i < SALLES.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute z-10 bg-vitrine group-hover:bg-platre max-sm:bottom-[-2px] max-sm:left-8 max-sm:h-[2px] max-sm:w-10 sm:top-8 sm:right-[-2px] sm:h-10 sm:w-[2px]"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
