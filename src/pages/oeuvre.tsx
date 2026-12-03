import { Accessibility, Baby, Clock, ExternalLink, Hand, Volume2 } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link, useLocation, useSearch } from 'wouter'
import { LecteurNotice } from '@/components/lecteur-notice'
import { OeuvreIcone } from '@/components/oeuvre-icone'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir } from '@/data/types'
import { statutOeuvre } from '@/lib/libelles'
import { useTitre } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { useVisite } from '@/lib/visite'
import Introuvable from './introuvable'

function NavigationVisite({ id }: { id: string }) {
  const visite = useVisite()
  const recherche = useSearch()
  if (!visite || !new URLSearchParams(recherche).has('visite')) return null
  const index = visite.etapes.findIndex((e) => e.oeuvreId === id)
  if (index < 0) return null
  const prec = visite.etapes[index - 1]
  const suiv = visite.etapes[index + 1]
  const titre = (oeuvreId: string) => OEUVRES.find((o) => o.id === oeuvreId)?.titre ?? oeuvreId

  return (
    <nav aria-label="Votre visite" className="border-2 border-klein bg-vitrine p-4">
      <p className="font-semibold text-klein">
        Votre visite : étape {index + 1} sur {visite.etapes.length}
      </p>
      <p className="mt-1 text-[0.9375rem]">{visite.etapes[index].pourquoi}</p>
      <div className="mt-3 flex flex-wrap justify-between gap-3 text-[0.9375rem]">
        {prec ? (
          <Link href={`/oeuvres/${prec.oeuvreId}?visite=1`} className="lien-discret text-encre">
            Étape précédente : {titre(prec.oeuvreId)}
          </Link>
        ) : (
          <Link href="/#composer" className="lien-discret text-encre">
            Revoir mon parcours
          </Link>
        )}
        {suiv ? (
          <Link href={`/oeuvres/${suiv.oeuvreId}?visite=1`} className="font-semibold text-klein underline underline-offset-4">
            Étape suivante : {titre(suiv.oeuvreId)}
          </Link>
        ) : (
          <Link href="/#composer" className="font-semibold text-klein underline underline-offset-4">
            Fin de la visite. Revenir au parcours
          </Link>
        )}
      </div>
    </nav>
  )
}

export default function PageOeuvre({ id }: { id: string }) {
  const index = OEUVRES.findIndex((o) => o.id === id)
  const oeuvre = OEUVRES[index]
  useTitre(oeuvre?.titre ?? 'Œuvre introuvable')
  // The text version lives in the URL (?texte=facile) so it can be shared or bookmarked.
  const recherche = useSearch()
  const [, naviguer] = useLocation()
  const vue: 'notice' | 'facile' = new URLSearchParams(recherche).get('texte') === 'facile' ? 'facile' : 'notice'
  function setVue(v: 'notice' | 'facile') {
    const params = new URLSearchParams(recherche)
    if (v === 'facile') params.set('texte', 'facile')
    else params.delete('texte')
    const qs = params.toString()
    naviguer(`/oeuvres/${id}${qs ? `?${qs}` : ''}`, { replace: true })
  }
  if (!oeuvre) return <Introuvable />

  const souvenir = estSouvenir(oeuvre)
  const salle = SALLES_PAR_ID[oeuvre.salle]
  const precedente = OEUVRES[index - 1]
  const suivante = OEUVRES[index + 1]
  const texte = vue === 'notice' ? oeuvre.notice : oeuvre.lectureFacile
  // The further the memory, the blurrier the display case. Text is never blurred.
  const flou: CSSProperties | undefined = souvenir
    ? ({ '--flou': `${((100 - (oeuvre.nettete ?? 50)) / 100) * 3.2}px`, '--saturation': 0.4 } as CSSProperties)
    : undefined

  return (
    <div className="contenu pt-8 sm:pt-12">
      <nav aria-label="Fil d'Ariane" className="text-sm text-brume">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="lien-discret text-brume">
              Accueil
            </Link>
            <span aria-hidden="true"> / </span>
          </li>
          <li>
            <Link href={`/salles/${salle.id}`} className="lien-discret text-brume">
              {salle.nom}
            </Link>
            <span aria-hidden="true"> / </span>
          </li>
          <li aria-current="page">{oeuvre.titre}</li>
        </ol>
      </nav>

      <div className="mt-6">
        <NavigationVisite id={oeuvre.id} />
      </div>

      <article className="mt-8 grid gap-10 lg:grid-cols-12">
        <header className="space-y-4 lg:col-span-7">
          <p
            className={cn('chiffres-frise text-[clamp(3.5rem,14vw,8rem)]', souvenir ? 'chiffres-contour' : 'text-encre')}
          >
            <span className="sr-only">Année </span>
            {oeuvre.annee}
          </p>
          <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.25rem] leading-tight outline-none sm:text-[3rem]">
            {oeuvre.titre}
          </h1>
          <p className="max-w-[50ch] text-xl">{oeuvre.accroche}</p>
          <p className={cn('text-[0.9375rem]', souvenir ? 'text-incertain' : 'text-succes')}>{statutOeuvre(oeuvre)}</p>
        </header>

        <figure
          className={cn(
            'relative flex aspect-[4/3] items-center justify-center overflow-hidden lg:col-span-5',
            souvenir ? 'border-2 border-dashed border-brume bg-platre' : 'border-2 border-encre bg-vitrine',
          )}
        >
          <div className="flou-souvenir" style={flou}>
            <OeuvreIcone nom={oeuvre.icone} className={cn('size-36 sm:size-44', souvenir ? 'text-brume' : 'text-klein')} />
          </div>
          <figcaption className="absolute bottom-0 left-0 right-0 bg-vitrine/90 px-4 py-2 text-sm text-brume">
            {souvenir
              ? `Vitrine du souvenir : netteté ${oeuvre.nettete} %. Plus le souvenir est lointain, plus il se brouille.`
              : `Vitrine : ${oeuvre.qui}.`}
          </figcaption>
        </figure>

        <section aria-labelledby="titre-notice" className="space-y-5 lg:col-span-7">
          <h2 id="titre-notice" className="sr-only">
            Notice
          </h2>
          <div role="group" aria-label="Version du texte" className="inline-flex rounded-sm border border-controle p-1">
            {(
              [
                ['notice', 'Notice complète'],
                ['facile', 'Lecture facile'],
              ] as const
            ).map(([v, libelle]) => (
              <button
                key={v}
                type="button"
                aria-pressed={vue === v}
                onClick={() => setVue(v)}
                className="min-h-10 rounded-sm px-4 text-[0.9375rem] font-medium aria-pressed:bg-encre aria-pressed:text-white"
              >
                {libelle}
              </button>
            ))}
          </div>
          <div className={cn('texte-notice space-y-4', vue === 'facile' && 'text-[1.3125rem] leading-[1.7]')}>
            {texte.split('\n\n').map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <LecteurNotice key={texte} texte={`${oeuvre.titre}. ${oeuvre.annee}. ${texte}`} />
        </section>

        <aside aria-label="Informations pratiques" className="space-y-6 lg:col-span-5">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-t border-trait pt-5 text-[0.9375rem]">
            <dt className="text-brume">Qui</dt>
            <dd>{oeuvre.qui}</dd>
            <dt className="text-brume">Salle</dt>
            <dd>
              <Link href={`/salles/${salle.id}`} className="lien-discret text-encre">
                {salle.nom}
              </Link>
            </dd>
            <dt className="text-brume">Durée</dt>
            <dd className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-brume" />
              {oeuvre.dureeMin} minutes conseillées
            </dd>
            <dt className="text-brume">Accès</dt>
            <dd>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-2">
                  <Accessibility aria-hidden="true" className="size-4 text-brume" /> {salle.acces}
                </li>
                <li className="flex items-center gap-2">
                  <Volume2 aria-hidden="true" className="size-4 text-brume" />
                  {oeuvre.audioDescription ? 'Audio-description disponible' : 'Pas d’audio-description : utilisez « Écouter la notice »'}
                </li>
                <li className="flex items-center gap-2">
                  <Hand aria-hidden="true" className="size-4 text-brume" />
                  {oeuvre.tactile ? 'Maquette à toucher' : 'Pas de maquette à toucher'}
                </li>
                {oeuvre.enfants && (
                  <li className="flex items-center gap-2">
                    <Baby aria-hidden="true" className="size-4 text-brume" /> Adaptée aux enfants
                  </li>
                )}
              </ul>
            </dd>
          </dl>

          {souvenir ? (
            <p className="border-l-2 border-dashed border-incertain pl-3 text-[0.9375rem]">
              Ce récit est un souvenir du futur, imaginé par l'équipe du musée. Aucune source ne peut encore le confirmer.
            </p>
          ) : (
            <div className="space-y-2">
              <h2 className="font-semibold">Sources</h2>
              <ul className="space-y-1.5 text-[0.9375rem]">
                {oeuvre.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-klein underline underline-offset-4">
                      {s.titre}
                      <ExternalLink aria-hidden="true" className="size-3.5" />
                      <span className="sr-only">(nouvel onglet)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </article>

      <nav aria-label="Œuvres voisines sur la frise" className="mt-16 flex flex-wrap justify-between gap-4 border-t border-trait pt-6">
        {precedente ? (
          <Link href={`/oeuvres/${precedente.id}`} className="lien-discret text-encre">
            {precedente.annee} : {precedente.titre}
          </Link>
        ) : (
          <span />
        )}
        {suivante && (
          <Link href={`/oeuvres/${suivante.id}`} className="lien-discret text-right text-encre">
            {suivante.annee} : {suivante.titre}
          </Link>
        )}
      </nav>
    </div>
  )
}
