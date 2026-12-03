import { LoaderCircle, Sparkles } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'wouter'
import { SALLES } from '@/data/salles'
import type { SalleId } from '@/data/types'
import { composerVisite, ErreurDemande, lireSante } from '@/lib/api'
import { masquerDonneesPerso } from '@/lib/parcours/masquer'
import {
  BESOINS,
  DUREES,
  LIBELLES_BESOINS,
  LIBELLES_CONFIANCE,
  LIBELLES_DUREES,
  LIBELLES_INTERETS,
  PRECISION_MAX,
  type Besoin,
  type DemandeVisite,
  type Duree,
  type EtatSante,
  type ParcoursResultat,
} from '@/lib/parcours/types'
import { enregistrerVisite, useVisite } from '@/lib/visite'
import { Choix } from './choix'
import { EtatIA } from './etat-ia'
import { pluriel } from './format'
import { ResultatVisite } from './resultat'

type Statut = 'repos' | 'chargement' | 'erreur'

function basculer<T>(liste: T[], valeur: T, actif: boolean): T[] {
  return actif ? [...liste, valeur] : liste.filter((v) => v !== valeur)
}

function annoncer(p: ParcoursResultat): string {
  const base = `Visite prête : ${pluriel(p.etapes.length, 'étape')}, ${p.dureeTotale} minutes.`
  if (p.mode === 'sans-ia') return `${base} Composée sans IA.`
  const doutes = p.incertitudes.length + (p.horsSujet ? 1 : 0)
  return `${base} Confiance ${LIBELLES_CONFIANCE[p.confiance]}.${doutes ? ` ${pluriel(doutes, 'point')} d'incertitude signalé${doutes > 1 ? 's' : ''}.` : ''}`
}

export function PanneauCopilote({ initial }: { initial?: DemandeVisite }) {
  const [duree, setDuree] = useState<Duree>(initial?.duree ?? 45)
  const [interets, setInterets] = useState<SalleId[]>(initial?.interets ?? [])
  const [besoins, setBesoins] = useState<Besoin[]>(initial?.besoins ?? [])
  const [precision, setPrecision] = useState(initial?.precision ?? '')
  const [sansIA, setSansIA] = useState(false)

  const [statut, setStatut] = useState<Statut>('repos')
  const [messageErreur, setMessageErreur] = useState('')
  const [annonce, setAnnonce] = useState('')
  const [sante, setSante] = useState<EtatSante | null>(null)
  const [santeChargee, setSanteChargee] = useState(false)

  const parcours = useVisite()
  const controleur = useRef<AbortController | null>(null)
  const refTitreResultat = useRef<HTMLHeadingElement>(null)
  const refBouton = useRef<HTMLButtonElement>(null)
  const idAide = useId()
  const idCompteur = useId()
  const idMasque = useId()

  useEffect(() => {
    const c = new AbortController()
    lireSante(c.signal).then((s) => {
      if (c.signal.aborted) return
      setSante(s)
      setSanteChargee(true)
    })
    return () => c.abort()
  }, [])

  // When a jury scenario prefilled the form, show the filled text and put the submit button under the keyboard.
  useEffect(() => {
    if (!initial) return
    const bouton = refBouton.current
    bouton?.scrollIntoView({ block: 'center' })
    bouton?.focus({ preventScroll: true })
  }, [initial])

  useEffect(() => () => controleur.current?.abort(), [])

  const { masques } = masquerDonneesPerso(precision)
  const iaIndisponible = santeChargee && sante?.ia !== 'disponible'

  async function soumettre(e: FormEvent) {
    e.preventDefault()
    controleur.current?.abort()
    const c = new AbortController()
    controleur.current = c
    setStatut('chargement')
    setMessageErreur('')
    const choixSansIA = sansIA
    setAnnonce(choixSansIA ? 'Composition de votre visite sans IA…' : 'Le copilote compose votre visite. Cela prend quelques secondes.')

    try {
      const resultat = await composerVisite({ duree, interets, besoins, precision }, { sansIA: choixSansIA, signal: c.signal })
      if (c.signal.aborted) return
      enregistrerVisite(resultat)
      setStatut('repos')
      setAnnonce(annoncer(resultat))
      requestAnimationFrame(() => refTitreResultat.current?.focus())
    } catch (err) {
      if (c.signal.aborted) return
      setStatut('erreur')
      const message = err instanceof ErreurDemande ? err.message : 'La visite n’a pas pu être composée.'
      setMessageErreur(`${message} Vérifiez vos choix puis réessayez.`)
      setAnnonce('')
    }
  }

  function annuler() {
    controleur.current?.abort()
    setStatut('repos')
    setAnnonce('Composition annulée.')
    refBouton.current?.focus()
  }

  // Erasing is undoable for 10 seconds instead of asking for confirmation.
  const [efface, setEfface] = useState<ParcoursResultat | null>(null)
  const refRetablir = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!efface) return
    const id = window.setTimeout(() => setEfface(null), 10_000)
    return () => window.clearTimeout(id)
  }, [efface])

  function effacer() {
    setEfface(parcours)
    enregistrerVisite(null)
    setAnnonce('Parcours effacé. Vous pouvez le rétablir pendant 10 secondes.')
    requestAnimationFrame(() => refRetablir.current?.focus())
  }

  function retablir() {
    if (!efface) return
    enregistrerVisite(efface)
    setEfface(null)
    setAnnonce('Parcours rétabli.')
    requestAnimationFrame(() => refTitreResultat.current?.focus())
  }

  const chargement = statut === 'chargement'

  return (
    <section
      id="composer"
      aria-labelledby="titre-copilote"
      className="scroll-mt-24 border-2 border-encre bg-vitrine p-5 sm:p-7"
    >
      <div className="space-y-2">
        <h2 id="titre-copilote" className="titre-large flex items-center gap-2 text-[1.5rem] leading-tight sm:text-[1.75rem]">
          <Sparkles aria-hidden="true" className="size-6 shrink-0 text-klein" strokeWidth={1.75} />
          Composer ma visite
        </h2>
        <p className="max-w-prose">
          Notre copilote choisit, parmi les œuvres du musée, un parcours qui tient dans votre temps et respecte vos
          besoins. Il vous dit quand il n'est pas sûr, et le musée reste visitable sans lui.
        </p>
        <EtatIA etat={sante} charge={santeChargee} />
      </div>

      <form onSubmit={soumettre} aria-busy={chargement} className="mt-6 space-y-6" noValidate>
        <fieldset className="space-y-2.5">
          <legend className="mb-2.5 font-semibold">Combien de temps avez-vous&nbsp;?</legend>
          <div className="flex flex-wrap gap-2">
            {DUREES.map((d) => (
              <Choix key={d} type="radio" name="duree" value={String(d)} checked={duree === d} onChange={() => setDuree(d)}>
                {LIBELLES_DUREES[d]}
              </Choix>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="mb-2.5 font-semibold">
            Ce qui vous intéresse <span className="font-normal text-brume">(facultatif)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {SALLES.map((s) => (
              <Choix
                key={s.id}
                type="checkbox"
                name="interets"
                value={s.id}
                checked={interets.includes(s.id)}
                onChange={(actif) => setInterets((l) => basculer(l, s.id, actif))}
              >
                {LIBELLES_INTERETS[s.id]}
              </Choix>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <legend className="mb-2.5 font-semibold">
            Vos besoins <span className="font-normal text-brume">(facultatif)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {BESOINS.map((b) => (
              <Choix
                key={b}
                type="checkbox"
                name="besoins"
                value={b}
                checked={besoins.includes(b)}
                onChange={(actif) => setBesoins((l) => basculer(l, b, actif))}
              >
                {LIBELLES_BESOINS[b]}
              </Choix>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="precision" className="block font-semibold">
            Dites-en plus <span className="font-normal text-brume">(facultatif)</span>
          </label>
          <p id={idAide} className="text-sm text-brume">
            Par exemple : « Nous venons avec deux enfants qui adorent les fusées. » N'écrivez pas votre nom : les e-mails,
            liens et numéros de téléphone sont masqués avant l'envoi.
          </p>
          <textarea
            id="precision"
            name="precision"
            rows={3}
            maxLength={PRECISION_MAX}
            autoComplete="off"
            value={precision}
            onChange={(e) => setPrecision(e.target.value)}
            aria-describedby={`${idAide} ${idCompteur}${masques.length ? ` ${idMasque}` : ''}`}
            disabled={sansIA}
            className="block w-full resize-y rounded-sm border border-controle bg-vitrine px-3 py-2.5 text-base leading-normal placeholder:text-brume hover:border-encre disabled:bg-platre disabled:text-brume"
          />
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-brume">
            <p id={idCompteur} className="tabular-nums">
              {precision.length} / {PRECISION_MAX} caractères
            </p>
            {masques.length > 0 && (
              <p id={idMasque} className="text-incertain">
                Sera masqué avant l'envoi : {masques.join(', ')}.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-sm bg-platre p-3">
          <input
            id="sans-ia"
            type="checkbox"
            checked={sansIA}
            onChange={(e) => setSansIA(e.target.checked)}
            className="mt-0.5 size-6 shrink-0 accent-klein"
            aria-describedby="sans-ia-aide"
          />
          <div>
            <label htmlFor="sans-ia" className="font-medium">
              Composer sans IA
            </label>
            <p id="sans-ia-aide" className="text-sm text-brume">
              Instantané et rien ne quitte votre appareil. Seules les cases cochées comptent.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            ref={refBouton}
            type="submit"
            disabled={chargement}
            className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-klein px-6 text-base font-semibold text-white hover:bg-encre disabled:cursor-wait disabled:opacity-80"
          >
            {chargement && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {chargement ? 'Composition en cours…' : 'Composer ma visite'}
          </button>
          {chargement && (
            <button
              type="button"
              onClick={annuler}
              className="inline-flex min-h-12 items-center rounded-sm border border-controle px-5 font-medium hover:border-encre"
            >
              Annuler
            </button>
          )}
        </div>
        <p className="text-sm text-brume">
          {sansIA || iaIndisponible
            ? "Aucun appel à l'IA."
            : "Un appel à l'IA par visite composée, rien n'est enregistré."}{' '}
          <Link href="/copilote" className="lien-discret text-encre">
            Comment marche notre copilote&nbsp;?
          </Link>
        </p>
      </form>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {annonce}
      </div>

      {statut === 'erreur' && (
        <p role="alert" className="mt-6 border-l-2 border-erreur pl-3 text-erreur">
          {messageErreur}
        </p>
      )}

      {chargement && (
        <div aria-hidden="true" className="mt-8 space-y-4 border-t-2 border-trait pt-6">
          <div className="h-7 w-2/3 animate-pulse rounded-sm bg-platre" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[2rem_1fr] gap-3">
              <div className="h-6 animate-pulse rounded-sm bg-platre" />
              <div className="h-12 animate-pulse rounded-sm bg-platre" />
            </div>
          ))}
        </div>
      )}

      {!chargement && parcours && <ResultatVisite ref={refTitreResultat} parcours={parcours} onEffacer={effacer} />}

      {!parcours && efface && (
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-trait pt-4 text-[0.9375rem]">
          <p>Parcours effacé.</p>
          <button
            ref={refRetablir}
            type="button"
            onClick={retablir}
            className="inline-flex min-h-10 items-center rounded-sm border border-controle px-4 font-medium hover:border-encre"
          >
            Rétablir le parcours
          </button>
        </div>
      )}
    </section>
  )
}
