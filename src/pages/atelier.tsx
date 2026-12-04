/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Embleme } from '@/components/embleme/embleme'
import { OEUVRES } from '@/data/oeuvres'
import { paletteDe } from '@/lib/palettes'

const IMAGES = [0, 0.17, 0.33, 0.5, 0.67, 0.83]

export default function Atelier() {
  const params = new URLSearchParams(window.location.search)
  const debut = Number(params.get('de') ?? 0)
  const nombre = Number(params.get('n') ?? 6)
  const liste = OEUVRES.slice().sort((a, b) => a.annee - b.annee).slice(debut, debut + nombre)
  return (
    <div className="contenu pt-24 pb-10">
      <h1 id="titre-page" tabIndex={-1} className="sr-only">
        Atelier des emblèmes
      </h1>
      <ul className="space-y-3">
        {liste.map((o) => {
          const p = paletteDe(o.id)
          return (
            <li key={o.id} className="flex items-center gap-3">
              <div className="w-40 shrink-0 text-xs">
                <p className="font-semibold">{o.annee} {o.id}</p>
                <p className="mt-1 flex gap-1">
                  {[p.principale, p.compagne, p.profonde, p.texte].map((c) => (
                    <span key={c} className="inline-block size-4 rounded-sm" style={{ background: c }} />
                  ))}
                </p>
              </div>
              {IMAGES.map((t) => (
                <Embleme key={t} id={o.id} taille={128} temps={t} />
              ))}
              <Embleme id={o.id} taille={128} anime />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
