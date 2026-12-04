/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Accessibility, Baby, Clock, ExternalLink, Hand, Volume2 } from 'lucide-react'
import { useEffect, type CSSProperties } from 'react'
import { Link, useLocation, useSearch } from 'wouter'
import { LecteurNotice } from '@/components/lecteur-notice'
import { BoutonMouvement } from '@/components/embleme/bouton-mouvement'
import { Embleme } from '@/components/embleme/embleme'
import { PhotoOeuvre } from '@/components/photo-oeuvre'
import { PHOTOS } from '@/data/photos'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES_PAR_ID } from '@/data/salles'
import { estSouvenir } from '@/data/types'
import { publierAnnee } from '@/lib/annee'
import { statutOeuvre } from '@/lib/libelles'
import { paletteDe } from '@/lib/palettes'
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
    <nav aria-label="Votre visite" className="border-2 border-accent bg-surface p-4">
      <p className="font-semibold text-accent">
        Votre visite : étape {index + 1} sur {visite.etapes.length}
      </p>
      <p className="mt-1 text-[0.9375rem]">{visite.etapes[index].pourquoi}</p>
      <div className="mt-3 flex flex-wrap justify-between gap-3 text-[0.9375rem]">
        {prec ? (
          <Link href={`/oeuvres/${prec.oeuvreId}?visite=1`} className="lien text-texte">
            Étape précédente : {titre(prec.oeuvreId)}
          </Link>
        ) : (
          <Link href="/#composer" className="lien text-texte">
            Revoir mon parcours
          </Link>
        )}
        {suiv ? (
          <Link href={`/oeuvres/${suiv.oeuvreId}?visite=1`} className="font-semibold text-accent underline underline-offset-4">
            Étape suivante : {titre(suiv.oeuvreId)}
          </Link>
        ) : (
          <Link href="/#composer" className="font-semibold text-accent underline underline-offset-4">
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
  useEffect(() => {
    if (oeuvre) publierAnnee(oeuvre.annee)
  }, [oeuvre])
  if (!oeuvre) return <Introuvable />

  const souvenir = estSouvenir(oeuvre)
  const salle = SALLES_PAR_ID[oeuvre.salle]
  const precedente = OEUVRES[index - 1]
  const suivante = OEUVRES[index + 1]
  const texte = vue === 'notice' ? oeuvre.notice : oeuvre.lectureFacile
  const palette = paletteDe(oeuvre.id)
  const styleAnnee: CSSProperties = souvenir ? { WebkitTextStroke: `1.5px ${palette.principale}` } : { color: palette.principale }

  const photo = PHOTOS[oeuvre.id]

  return (
    <>
      <section aria-labelledby="titre-page" className="relative flex min-h-[86svh] flex-col sm:min-h-[94svh]">
        <PhotoOeuvre oeuvre={oeuvre} grande priorite animerEmbleme embleme={!photo} className="absolute inset-0" />
        <div className="contenu relative z-10 flex flex-1 flex-col pt-24 pb-10 sm:pt-28 sm:pb-14">
          <nav aria-label="Fil d'Ariane" className="text-sm text-texte-2">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href="/" className="lien text-texte-2">
                  Accueil
                </Link>
                <span aria-hidden="true"> / </span>
              </li>
              <li>
                <Link href={`/salles/${salle.id}`} className="lien text-texte-2">
                  {salle.nom}
                </Link>
                <span aria-hidden="true"> / </span>
              </li>
              <li aria-current="page">{oeuvre.titre}</li>
            </ol>
          </nav>
          <div className="mt-auto max-w-3xl pt-16">
            <div className="flex items-center gap-4">
              {photo && <Embleme id={oeuvre.id} taille={48} anime className="shrink-0" />}
              <p className="text-sm tracking-[0.2em] uppercase" style={{ color: palette.texte }}>
                {salle.nom}
                <span aria-hidden="true"> / </span>
                {souvenir ? 'Souvenir du futur' : 'Fait vérifié'}
              </p>
            </div>
            <p className={cn('chiffres mt-5 text-[clamp(4rem,14vw,9rem)]', souvenir && 'chiffres-contour')} style={styleAnnee}>
              <span className="sr-only">Année </span>
              {oeuvre.annee}
            </p>
            <h1 id="titre-page" tabIndex={-1} className="titre-large mt-4 text-[2.4rem] leading-[1.02] outline-none sm:text-[3.6rem]">
              {oeuvre.titre}
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-texte/90 sm:text-xl">{oeuvre.accroche}</p>
          </div>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-lg text-xs leading-relaxed text-texte-2">
              {photo && (
                <>
                  {souvenir ? "Image d'illustration : " : 'Photo : '}
                  <a href={photo.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-texte">
                    {photo.auteur}
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                  , {photo.licence}.
                </>
              )}
            </p>
            <BoutonMouvement />
          </div>
        </div>
      </section>

      <div className="contenu pt-16 sm:pt-24">
        <NavigationVisite id={oeuvre.id} />

        <article className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-20">
        <section aria-labelledby="titre-notice" className="space-y-6 lg:col-span-7">
          <h2 id="titre-notice" className="sr-only">
            Notice
          </h2>
          <p className={cn('text-[0.9375rem]', souvenir ? 'text-incertain' : 'text-succes')}>{statutOeuvre(oeuvre)}</p>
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
                className="min-h-10 rounded-sm px-4 text-[0.9375rem] font-medium aria-pressed:bg-accent aria-pressed:text-sur-accent"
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
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-t border-ligne pt-5 text-[0.9375rem]">
            <dt className="text-texte-2">Qui</dt>
            <dd>{oeuvre.qui}</dd>
            <dt className="text-texte-2">Salle</dt>
            <dd>
              <Link href={`/salles/${salle.id}`} className="lien text-texte">
                {salle.nom}
              </Link>
            </dd>
            <dt className="text-texte-2">Durée</dt>
            <dd className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-texte-2" />
              {oeuvre.dureeMin} minutes conseillées
            </dd>
            <dt className="text-texte-2">Accès</dt>
            <dd>
              <ul className="space-y-1.5">
                <li className="flex items-center gap-2">
                  <Accessibility aria-hidden="true" className="size-4 text-texte-2" /> {salle.acces}
                </li>
                <li className="flex items-center gap-2">
                  <Volume2 aria-hidden="true" className="size-4 text-texte-2" />
                  {oeuvre.audioDescription ? 'Audio-description disponible' : "Pas d'audio-description. Utilisez le bouton Écouter la notice."}
                </li>
                <li className="flex items-center gap-2">
                  <Hand aria-hidden="true" className="size-4 text-texte-2" />
                  {oeuvre.tactile ? 'Maquette à toucher' : 'Pas de maquette à toucher'}
                </li>
                {oeuvre.enfants && (
                  <li className="flex items-center gap-2">
                    <Baby aria-hidden="true" className="size-4 text-texte-2" /> Adaptée aux enfants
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
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent underline underline-offset-4">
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

      <nav aria-label="Œuvres voisines sur la frise" className="mt-16 flex flex-wrap justify-between gap-4 border-t border-ligne pt-6">
        {precedente ? (
          <Link href={`/oeuvres/${precedente.id}`} className="lien text-texte">
            {precedente.annee} : {precedente.titre}
          </Link>
        ) : (
          <span />
        )}
        {suivante && (
          <Link href={`/oeuvres/${suivante.id}`} className="lien text-right text-texte">
            {suivante.annee} : {suivante.titre}
          </Link>
        )}
      </nav>
      </div>
    </>
  )
}
