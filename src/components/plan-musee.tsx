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
    <ol className="grid gap-px overflow-hidden rounded-lg border border-ligne bg-ligne sm:grid-cols-5">
      {SALLES.map((salle) => {
        const oeuvres = OEUVRES.filter((o) => o.salle === salle.id).sort((a, b) => a.annee - b.annee)
        const palette = PALETTES_SALLES[salle.id]
        return (
          <li key={salle.id} className="group relative flex flex-col gap-3 bg-surface p-6 transition-colors hover:bg-surface-2 focus-within:bg-surface-2 sm:min-h-[22rem]">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: palette.principale }} />
            <span className="text-sm text-texte-2">Salle {salle.ordre}</span>
            <h3 className="text-xl leading-tight font-bold" style={{ fontStretch: '110%' }}>
              <Link
                href={`/salles/${salle.id}`}
                className="text-texte no-underline after:absolute after:inset-0 after:content-[''] group-hover:text-[var(--teinte)]"
                style={{ ['--teinte' as string]: palette.texte }}
              >
                {salle.nom}
              </Link>
            </h3>
            <p className="text-[0.9375rem] leading-relaxed text-texte-2">{salle.description}</p>
            <div aria-hidden="true" className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {oeuvres.map((o) => (
                <Embleme key={o.id} id={o.id} taille={34} className={estSouvenir(o) ? 'opacity-80' : ''} />
              ))}
            </div>
            <p className="text-sm text-texte-2">
              {oeuvres.length} œuvres, de {oeuvres[0].annee} à {oeuvres[oeuvres.length - 1].annee}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
