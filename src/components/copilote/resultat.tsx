/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { forwardRef } from 'react'
import { Link } from 'wouter'
import { lancerVisite3D } from '@/components/couloir/couloir'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir } from '@/data/types'
import {
  EXPLICATIONS_SANS_IA,
  LIBELLES_BESOINS,
  LIBELLES_CONFIANCE,
  LIBELLES_DUREES,
  LIBELLES_INTERETS,
  type Confiance,
  type ParcoursResultat,
} from '@/lib/parcours/types'
import { signalerHorsSujet } from '@/lib/libelles'
import { cn } from '@/lib/utils'
import { formaterNombre, nomModele, pluriel } from './format'

const PAR_ID = new Map(OEUVRES.map((o) => [o.id, o]))

const NIVEAUX: Record<Confiance, number> = { faible: 1, moyenne: 2, elevee: 3 }

const SENS_CONFIANCE: Record<Confiance, string | null> = {
  elevee: null,
  moyenne: 'Une partie de votre demande est mal couverte.',
  faible: 'Demande floue. Prenez ce parcours comme une idée.',
}

function Jauge({ confiance }: { confiance: Confiance }) {
  const n = NIVEAUX[confiance]
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn('h-2 w-6 rounded-full', i <= n ? (n === 3 ? 'bg-succes' : 'bg-incertain') : 'bg-surface-2')} />
        ))}
      </span>
      <p className="text-sm">
        <span className="font-semibold">Confiance {LIBELLES_CONFIANCE[confiance]}.</span>
        {SENS_CONFIANCE[confiance] && <span className="text-texte-2"> {SENS_CONFIANCE[confiance]}</span>}
      </p>
    </div>
  )
}

export const ResultatVisite = forwardRef<HTMLHeadingElement, { parcours: ParcoursResultat; onEffacer: () => void }>(
  function ResultatVisite({ parcours: p, onEffacer }, refTitre) {
    const premiere = p.etapes[0]?.oeuvreId
    const horsSujet = signalerHorsSujet(p)
    return (
      <section aria-labelledby="titre-visite" className="apparaitre space-y-6 break-words p-5">
        <div>
          <h3 id="titre-visite" ref={refTitre} tabIndex={-1} className="titre-large text-2xl leading-tight">
            {p.titre}
          </h3>
          <p className="mt-1 text-sm text-texte-2 tabular-nums">
            {pluriel(p.etapes.length, 'étape')}, {p.dureeTotale} min sur {LIBELLES_DUREES[p.dureeDemandee]}
          </p>
        </div>

        {p.mode === 'ia' ? (
          <Jauge confiance={p.confiance} />
        ) : (
          <p className="flex items-center gap-3 text-sm text-texte-2">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-dashed border-texte-2" />
            Composé sans IA.
          </p>
        )}

        <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[0.95rem] before:w-px before:bg-ligne">
          {p.etapes.map((e, i) => {
            const o = PAR_ID.get(e.oeuvreId)
            if (!o) return null
            const souvenir = estSouvenir(o)
            return (
              <li key={e.oeuvreId} className="relative grid grid-cols-[2rem_1fr] gap-x-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 flex size-8 items-center justify-center rounded-full text-sm font-bold',
                    souvenir ? 'border border-dashed border-accent bg-fond text-accent' : 'bg-accent text-sur-accent',
                  )}
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <Link href={`/oeuvres/${o.id}?visite=1`} className="lien leading-snug font-semibold">
                    {o.titre}
                  </Link>
                  <p className="mt-0.5 text-sm text-texte-2">
                    <span className="tabular-nums">{o.annee}</span>, {SALLES_PAR_ID[o.salle].nom}, {e.minutes} min
                    {souvenir && <span className="text-accent">, souvenir du futur</span>}
                  </p>
                  {e.pourquoi && <p className="mt-1.5 text-sm leading-relaxed text-texte-2">{e.pourquoi}</p>}
                </div>
              </li>
            )
          })}
        </ol>

        {p.conseil && <p className="rounded-md bg-surface-2 p-3 text-sm">{p.conseil}</p>}

        {(p.incertitudes.length > 0 || horsSujet) && (
          <div className="rounded-md border border-incertain/40 p-3">
            <h4 className="text-sm font-semibold text-incertain">
              {p.mode === 'ia' ? "Ce dont le copilote n'est pas sûr" : 'À savoir'}
            </h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {horsSujet && <li>Une partie de votre demande ne parlait pas de la visite. Le copilote ne l'a pas suivie.</li>}
              {p.incertitudes.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        {p.horsCollection.length > 0 && (
          <div className="rounded-md border border-ligne p-3">
            <h4 className="text-sm font-semibold">Absent du musée</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {p.horsCollection.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-texte-2">Le copilote n'a rien inventé à la place.</p>
          </div>
        )}

        <div className="grid gap-2.5">
          {premiere && (
            <Link href={`/oeuvres/${premiere}?visite=1`} className="bouton bouton-accent w-full justify-center no-underline">
              Commencer la visite
            </Link>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={lancerVisite3D} className="bouton bouton-ligne flex-1 justify-center">
              Voir dans le couloir
            </button>
            <button type="button" onClick={onEffacer} className="bouton text-texte-2 hover:text-texte">
              Effacer
            </button>
          </div>
        </div>

        <details className="rounded-md border border-ligne text-sm">
          <summary className="px-3 py-2 font-medium">Comment ce parcours a été fait</summary>
          <div className="space-y-3 border-t border-ligne px-3 py-3">
            <p>
              {p.mode === 'sans-ia'
                ? `${p.raisonSansIA ? `${EXPLICATIONS_SANS_IA[p.raisonSansIA]} ` : ''}Œuvres choisies d'après vos cases, sans appel à l'IA.`
                : p.depuisCache
                  ? "Même demande que tout à l'heure : réponse reprise, sans nouvel appel."
                  : `Composé par ${nomModele(p.modele)} en un seul appel de ${(p.dureeMs / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}\u00a0s, puis vérifié par les règles du musée.`}
            </p>
            {p.donneesEnvoyees && (
              <>
                <p className="font-medium">Envoyé à Gemini, mot pour mot :</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                  <dt className="text-texte-2">Durée</dt>
                  <dd>{LIBELLES_DUREES[p.donneesEnvoyees.duree]}</dd>
                  <dt className="text-texte-2">Thèmes</dt>
                  <dd>{p.donneesEnvoyees.interets.map((i) => LIBELLES_INTERETS[i]).join(', ') || 'aucun'}</dd>
                  <dt className="text-texte-2">Besoins</dt>
                  <dd>{p.donneesEnvoyees.besoins.map((b) => LIBELLES_BESOINS[b]).join(', ') || 'aucun'}</dd>
                  <dt className="text-texte-2">Texte</dt>
                  <dd>{p.donneesEnvoyees.precision || 'aucun'}</dd>
                  {p.donneesEnvoyees.masques.length > 0 && (
                    <>
                      <dt className="text-texte-2">Masqué</dt>
                      <dd>{p.donneesEnvoyees.masques.join(', ')}</dd>
                    </>
                  )}
                  {p.jetons && (
                    <>
                      <dt className="text-texte-2">Coût</dt>
                      <dd>
                        {formaterNombre(p.jetons.entree)} jetons lus, {formaterNombre(p.jetons.sortie)} écrits
                      </dd>
                    </>
                  )}
                </dl>
              </>
            )}
          </div>
        </details>
      </section>
    )
  },
)
