/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Link } from 'wouter'
import { Embleme } from '@/components/embleme/embleme'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES } from '@/data/salles'
import { estSouvenir } from '@/data/types'
import { PALETTES_SALLES } from '@/lib/palettes'

export function PlanMusee() {
  return (
    <ol className="mt-16 grid gap-y-14 sm:mt-20 sm:grid-cols-3 sm:gap-x-10 sm:gap-y-20 lg:grid-cols-5 lg:gap-x-8">
      {SALLES.map((salle) => {
        const oeuvres = OEUVRES.filter((o) => o.salle === salle.id).sort((a, b) => a.annee - b.annee)
        const palette = PALETTES_SALLES[salle.id]
        return (
          <li
            key={salle.id}
            className="group relative grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-5 sm:flex sm:flex-col"
            style={{ ['--teinte' as string]: palette.texte }}
          >
            <span aria-hidden="true" className="chiffres text-[3.5rem] sm:text-[5.5rem]" style={{ color: palette.principale }}>
              {salle.ordre}
            </span>
            <div className="sm:mt-7 sm:flex sm:flex-1 sm:flex-col">
              <h3 className="text-xl leading-tight font-bold" style={{ fontStretch: '110%' }}>
                <Link
                  href={`/salles/${salle.id}`}
                  className="text-texte no-underline transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-[var(--teinte)] focus-visible:text-[var(--teinte)]"
                >
                  {salle.nom}
                </Link>
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-texte-2">{salle.description}</p>
              <div aria-hidden="true" className="mt-6 flex flex-wrap gap-1 sm:mt-auto sm:pt-6">
                {oeuvres.map((o) => (
                  <Embleme key={o.id} id={o.id} taille={30} className={estSouvenir(o) ? 'opacity-80' : ''} />
                ))}
              </div>
              <p className="mt-4 text-sm text-texte-2">
                {oeuvres.length} œuvres, de {oeuvres[0].annee} à {oeuvres[oeuvres.length - 1].annee}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
