import { CircleAlert, Info, Route, ShieldQuestion } from 'lucide-react'
import { forwardRef } from 'react'
import { Link } from 'wouter'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir } from '@/data/types'
import {
  EXPLICATIONS_SANS_IA,
  LIBELLES_BESOINS,
  LIBELLES_CONFIANCE,
  LIBELLES_DUREES,
  LIBELLES_INTERETS,
  type ParcoursResultat,
} from '@/lib/parcours/types'
import { cn } from '@/lib/utils'
import { formaterNombre, nomModele, pluriel } from './format'

const PAR_ID = new Map(OEUVRES.map((o) => [o.id, o]))

const SENS_CONFIANCE = {
  elevee: 'Votre demande est claire et la collection y répond bien.',
  moyenne: 'Une partie de votre demande est mal couverte par la collection ou demande vérification.',
  faible: 'Votre demande est ambiguë, hors sujet ou peu couverte : prenez ce parcours comme une suggestion.',
} as const

function Provenance({ p }: { p: ParcoursResultat }) {
  if (p.mode === 'sans-ia') {
    return (
      <div className="flex items-start gap-2 rounded-sm border border-incertain/40 bg-incertain/5 p-3 text-[0.9375rem]">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-incertain" />
        <p>
          <strong className="font-semibold">Composée sans IA.</strong> {p.raisonSansIA && EXPLICATIONS_SANS_IA[p.raisonSansIA]}{' '}
          Les règles du musée ont choisi les œuvres d'après vos cases cochées. Aucun appel à l'IA.
        </p>
      </div>
    )
  }
  return (
    <p className="text-[0.9375rem] text-brume">
      {p.depuisCache
        ? `Même demande que tout à l'heure : parcours repris tel quel, sans nouvel appel à l'IA.`
        : `Composée par ${nomModele(p.modele)} en 1 appel, en ${(p.dureeMs / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s, puis vérifiée par les règles du musée.`}
    </p>
  )
}

export const ResultatVisite = forwardRef<HTMLHeadingElement, { parcours: ParcoursResultat; onEffacer: () => void }>(
  function ResultatVisite({ parcours: p, onEffacer }, refTitre) {
    const premiere = p.etapes[0]?.oeuvreId
    return (
      <section aria-labelledby="titre-visite" className="mt-8 space-y-5 border-t-2 border-encre pt-6 break-words">
        <div className="space-y-1">
          <h3 id="titre-visite" ref={refTitre} tabIndex={-1} className="titre-large text-2xl leading-tight outline-none">
            {p.titre}
          </h3>
          <p className="text-[0.9375rem]">
            {pluriel(p.etapes.length, 'étape')}, {p.dureeTotale} minutes pour {LIBELLES_DUREES[p.dureeDemandee]} disponibles.
          </p>
        </div>

        <Provenance p={p} />

        {p.mode === 'ia' && (
          <div className={cn('flex items-start gap-2 text-[0.9375rem]', p.confiance !== 'elevee' && 'text-incertain')}>
            <ShieldQuestion aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              <strong className="font-semibold">Confiance du copilote : {LIBELLES_CONFIANCE[p.confiance]}.</strong>{' '}
              {SENS_CONFIANCE[p.confiance]}
            </p>
          </div>
        )}

        {p.etapes.length > 0 && (
          <ol className="space-y-4">
            {p.etapes.map((e, i) => {
              const o = PAR_ID.get(e.oeuvreId)
              if (!o) return null
              return (
                <li key={e.oeuvreId} className="grid grid-cols-[2rem_1fr] gap-x-3">
                  <span aria-hidden="true" className="chiffres-frise pt-0.5 text-2xl text-klein">
                    {i + 1}
                  </span>
                  <div className="space-y-0.5">
                    <Link
                      href={`/oeuvres/${o.id}?visite=1`}
                      className="font-semibold text-encre underline decoration-trait underline-offset-4 hover:decoration-klein"
                    >
                      {o.titre}
                    </Link>
                    <p className="text-sm text-brume">
                      {o.annee}, salle « {SALLES_PAR_ID[o.salle].nom} », {e.minutes} min.{' '}
                      {estSouvenir(o) ? 'Souvenir du futur.' : 'Archive vérifiée.'}
                    </p>
                    <p className="text-[0.9375rem]">{e.pourquoi}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}

        {p.conseil && <p className="border-l-2 border-klein pl-3 text-[0.9375rem]">{p.conseil}</p>}

        {(p.incertitudes.length > 0 || p.horsSujet) && (
          <div className="space-y-2">
            <h4 className="flex items-center gap-2 font-semibold text-incertain">
              <CircleAlert aria-hidden="true" className="size-4" />
              {p.mode === 'ia' ? "Ce dont le copilote n'est pas sûr" : 'À savoir'}
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-[0.9375rem]">
              {p.horsSujet && (
                <li>Une partie de votre demande ne concernait pas la visite du musée : le copilote ne l'a pas suivie.</li>
              )}
              {p.incertitudes.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        {p.horsCollection.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold">Ce que le musée n'expose pas</h4>
            <ul className="list-disc space-y-1 pl-5 text-[0.9375rem]">
              {p.horsCollection.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="text-sm text-brume">Le copilote ne l'a pas inventé : ce n'est pas dans la collection.</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          {premiere && (
            <Link
              href={`/oeuvres/${premiere}?visite=1`}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-klein px-5 font-semibold text-white no-underline hover:bg-encre"
            >
              <Route aria-hidden="true" className="size-4" />
              Commencer la visite
            </Link>
          )}
          <button
            type="button"
            onClick={onEffacer}
            className="inline-flex min-h-11 items-center rounded-sm border border-controle bg-vitrine px-5 font-medium hover:border-encre"
          >
            Effacer ce parcours
          </button>
        </div>

        <details className="rounded-sm border border-trait bg-platre/60 p-3 text-[0.9375rem]">
          <summary className="font-medium">Ce qui a été envoyé à l'IA</summary>
          {p.donneesEnvoyees ? (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-brume">Durée</dt>
              <dd>{LIBELLES_DUREES[p.donneesEnvoyees.duree]}</dd>
              <dt className="text-brume">Intérêts</dt>
              <dd>{p.donneesEnvoyees.interets.map((i) => LIBELLES_INTERETS[i]).join(', ') || 'aucun'}</dd>
              <dt className="text-brume">Besoins</dt>
              <dd>{p.donneesEnvoyees.besoins.map((b) => LIBELLES_BESOINS[b]).join(', ') || 'aucun'}</dd>
              <dt className="text-brume">Précision</dt>
              <dd className="break-words">{p.donneesEnvoyees.precision || 'aucune'}</dd>
              {p.donneesEnvoyees.masques.length > 0 && (
                <>
                  <dt className="text-brume">Masqué</dt>
                  <dd>{p.donneesEnvoyees.masques.join(', ')}</dd>
                </>
              )}
              {p.jetons && (
                <>
                  <dt className="text-brume">Jetons</dt>
                  <dd>
                    {formaterNombre(p.jetons.entree)} lus (dont le catalogue du musée), {formaterNombre(p.jetons.sortie)}{' '}
                    écrits
                  </dd>
                </>
              )}
            </dl>
          ) : (
            <p className="mt-2">
              {p.depuisCache ? "Rien de nouveau : le parcours a été repris d'une demande identique." : "Rien : aucun appel à l'IA."}
            </p>
          )}
        </details>
      </section>
    )
  },
)
