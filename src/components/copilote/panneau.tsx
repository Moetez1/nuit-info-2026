/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import {
  Accessibility,
  Baby,
  BookOpen,
  Ear,
  Eye,
  HandHeart,
  HeartPulse,
  Leaf,
  LoaderCircle,
  Plus,
  Rocket,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'wouter'
import { OEUVRES } from '@/data/oeuvres'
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
import { pluriel } from './format'
import { ResultatVisite } from './resultat'

const ICONES_SALLES: Record<SalleId, LucideIcon> = {
  ciel: Rocket,
  corps: HeartPulse,
  planete: Leaf,
  savoirs: BookOpen,
  solidarite: HandHeart,
}

const ICONES_BESOINS: Record<Besoin, LucideIcon> = {
  fauteuil: Accessibility,
  malvoyance: Eye,
  malentendance: Ear,
  enfants: Baby,
  'lecture-facile': Type,
}

const DETAILS_DUREES: Record<Duree, string> = {
  20: 'Express, 2 ou 3 œuvres',
  45: 'Classique, 4 à 6 œuvres',
  90: 'Grand tour, 8 œuvres',
}

const SUGGESTIONS = [
  'On vient avec des enfants.',
  "J'adore l'espace et les robots.",
  'Je veux surtout voir le futur.',
  'Seulement des faits réels.',
]

const DUREE_MOYENNE = OEUVRES.reduce((t, o) => t + o.dureeMin, 0) / OEUVRES.length

type Statut = 'repos' | 'chargement' | 'erreur'

function basculer<T>(liste: T[], valeur: T, actif: boolean): T[] {
  return actif ? [...liste, valeur] : liste.filter((v) => v !== valeur)
}

function annoncer(p: ParcoursResultat): string {
  const base = `Visite prête : ${pluriel(p.etapes.length, 'étape')}, ${p.dureeTotale} minutes.`
  if (p.mode === 'sans-ia') return `${base} Composée sans IA.`
  const doutes = p.incertitudes.length + (p.horsSujet ? 1 : 0)
  return `${base} Confiance ${LIBELLES_CONFIANCE[p.confiance]}.${doutes ? ` ${pluriel(doutes, 'point')} à vérifier.` : ''}`
}

function Etape({ numero, titre, aide, children }: { numero: number; titre: string; aide?: string; children: ReactNode }) {
  return (
    <fieldset className="grid grid-cols-[2rem_1fr] gap-x-3">
      <span aria-hidden="true" className="chiffres pt-1 text-2xl text-accent">
        {numero}
      </span>
      <div className="min-w-0">
        <legend className="text-lg font-semibold">
          {titre}
          {aide && <span className="ml-2 text-sm font-normal text-texte-2">{aide}</span>}
        </legend>
        <div className="mt-3">{children}</div>
      </div>
    </fieldset>
  )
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
  const [efface, setEfface] = useState<ParcoursResultat | null>(null)

  const parcours = useVisite()
  const controleur = useRef<AbortController | null>(null)
  const refTitreResultat = useRef<HTMLHeadingElement>(null)
  const refBouton = useRef<HTMLButtonElement>(null)
  const refRetablir = useRef<HTMLButtonElement>(null)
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

  useEffect(() => {
    if (!initial) return
    const bouton = refBouton.current
    bouton?.scrollIntoView({ block: 'center' })
    bouton?.focus({ preventScroll: true })
  }, [initial])

  useEffect(() => () => controleur.current?.abort(), [])

  useEffect(() => {
    if (!efface) return
    const id = window.setTimeout(() => setEfface(null), 10_000)
    return () => window.clearTimeout(id)
  }, [efface])

  const { masques } = masquerDonneesPerso(precision)
  const iaActive = !sansIA && santeChargee && sante?.ia === 'disponible'
  const estimation = Math.min(8, Math.max(1, Math.round(duree / DUREE_MOYENNE)))

  async function soumettre(e: FormEvent) {
    e.preventDefault()
    controleur.current?.abort()
    const c = new AbortController()
    controleur.current = c
    setStatut('chargement')
    setMessageErreur('')
    setAnnonce(iaActive ? 'Le copilote compose votre visite.' : 'Composition de votre visite.')
    try {
      const resultat = await composerVisite({ duree, interets, besoins, precision }, { sansIA, signal: c.signal })
      if (c.signal.aborted) return
      enregistrerVisite(resultat)
      setStatut('repos')
      setAnnonce(annoncer(resultat))
      requestAnimationFrame(() => refTitreResultat.current?.focus())
    } catch (err) {
      if (c.signal.aborted) return
      setStatut('erreur')
      setMessageErreur(
        err instanceof ErreurDemande
          ? "Votre demande n'a pas pu être lue. Vérifiez vos choix, puis réessayez."
          : "La visite n'a pas pu être composée. Réessayez dans un instant.",
      )
      setAnnonce('')
    }
  }

  function annuler() {
    controleur.current?.abort()
    setStatut('repos')
    setAnnonce('Composition annulée.')
    refBouton.current?.focus()
  }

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

  function ajouterSuggestion(s: string) {
    setPrecision((p) => (p.includes(s) ? p : `${p ? `${p.trim()} ` : ''}${s}`).slice(0, PRECISION_MAX))
  }

  const chargement = statut === 'chargement'

  return (
    <section id="composer" aria-labelledby="titre-copilote" className="scroll-mt-20">
      <div className="max-w-2xl">
        <p className="text-sm tracking-[0.2em] text-texte-2 uppercase">Le copilote</p>
        <h2 id="titre-copilote" className="titre-large mt-4 text-[2.4rem] leading-none sm:text-[4rem]">
          Composer ma visite
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-texte-2">
          Dites combien de temps vous avez et ce qui vous plaît. Le copilote choisit les œuvres et dit quand il doute.
        </p>
      </div>

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20">
        <form onSubmit={soumettre} aria-busy={chargement} className="space-y-12" noValidate>
          <Etape numero={1} titre="Combien de temps ?">
            <div className="flex flex-wrap gap-2.5">
              {DUREES.map((d) => (
                <Choix
                  key={d}
                  type="radio"
                  name="duree"
                  value={String(d)}
                  checked={duree === d}
                  onChange={() => setDuree(d)}
                  detail={DETAILS_DUREES[d]}
                  grand
                >
                  {LIBELLES_DUREES[d]}
                </Choix>
              ))}
            </div>
          </Etape>

          <Etape numero={2} titre="Ce qui vous attire" aide="facultatif">
            <div className="flex flex-wrap gap-2.5">
              {SALLES.map((s) => (
                <Choix
                  key={s.id}
                  type="checkbox"
                  name="interets"
                  value={s.id}
                  checked={interets.includes(s.id)}
                  onChange={(actif) => setInterets((l) => basculer(l, s.id, actif))}
                  icone={ICONES_SALLES[s.id]}
                >
                  {LIBELLES_INTERETS[s.id]}
                </Choix>
              ))}
            </div>
          </Etape>

          <Etape numero={3} titre="Vos besoins" aide="facultatif">
            <div className="flex flex-wrap gap-2.5">
              {BESOINS.map((b) => (
                <Choix
                  key={b}
                  type="checkbox"
                  name="besoins"
                  value={b}
                  checked={besoins.includes(b)}
                  onChange={(actif) => setBesoins((l) => basculer(l, b, actif))}
                  icone={ICONES_BESOINS[b]}
                >
                  {LIBELLES_BESOINS[b]}
                </Choix>
              ))}
            </div>
          </Etape>

          <Etape numero={4} titre="Un mot de plus" aide="facultatif">
            <label htmlFor="precision" className="sr-only">
              Un mot de plus pour le copilote
            </label>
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
              placeholder="Par exemple : on vient avec deux enfants fans de fusées."
              className="block w-full resize-y rounded-lg border border-controle bg-surface px-3.5 py-3 text-base text-texte placeholder:text-texte-2/70 hover:border-texte disabled:opacity-50"
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={sansIA}
                  onClick={() => ajouterSuggestion(s)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ligne px-3 text-sm text-texte-2 transition-colors hover:border-accent hover:text-texte disabled:opacity-50"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-texte-2">
              <p id={idAide}>N'écrivez pas votre nom. E-mails, liens et numéros sont masqués avant l'envoi.</p>
              <p id={idCompteur} className="tabular-nums">
                {precision.length}/{PRECISION_MAX}
              </p>
            </div>
            {masques.length > 0 && (
              <p id={idMasque} className="mt-1 text-sm text-incertain">
                Sera masqué : {masques.join(', ')}.
              </p>
            )}
          </Etape>

          <div className="space-y-4 border-t border-ligne pt-7">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={sansIA}
                onChange={(e) => setSansIA(e.target.checked)}
                className="mt-0.5 size-6 shrink-0 accent-accent"
                aria-describedby="sans-ia-aide"
              />
              <span>
                <span className="font-medium">Composer sans IA</span>
                <span id="sans-ia-aide" className="block text-sm text-texte-2">
                  Instantané. Rien ne quitte votre appareil. Seules les cases cochées comptent.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                ref={refBouton}
                type="submit"
                disabled={chargement}
                className="bouton bouton-accent min-h-13 px-7 text-lg disabled:cursor-wait disabled:opacity-80"
              >
                {chargement && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
                {chargement ? 'Composition en cours' : 'Composer ma visite'}
              </button>
              {chargement && (
                <button type="button" onClick={annuler} className="bouton bouton-ligne">
                  Annuler
                </button>
              )}
            </div>
            <p className="text-sm text-texte-2">
              {iaActive ? "Un seul appel à l'IA par visite. Rien n'est enregistré." : "Les règles du musée composent la visite. Aucun appel à l'IA."}{' '}
              <Link href="/copilote" className="lien">
                Comment marche notre copilote ?
              </Link>
            </p>
          </div>
        </form>

        <aside aria-label="Votre billet de visite" className="lg:sticky lg:top-24 lg:self-start">
          <div className="grain relative overflow-hidden rounded-lg border border-ligne bg-surface">
            <div aria-hidden="true" className="absolute top-[4.4rem] -left-3 size-6 rounded-full border border-ligne bg-fond" />
            <div aria-hidden="true" className="absolute top-[4.4rem] -right-3 size-6 rounded-full border border-ligne bg-fond" />
            <div className="border-b border-dashed border-ligne px-5 py-4">
              <p className="text-sm text-texte-2">Billet de visite</p>
              <p className="text-xl font-semibold">Musée des réussites</p>
            </div>

            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {annonce}
            </div>

            {statut === 'erreur' && (
              <p role="alert" className="m-5 rounded-md border border-erreur/50 bg-erreur/10 p-3 text-erreur">
                {messageErreur}
              </p>
            )}

            {chargement && (
              <div aria-hidden="true" className="space-y-3 p-5">
                <p className="text-sm text-texte-2">Le copilote parcourt les {OEUVRES.length} œuvres.</p>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-md bg-surface-2" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
            )}

            {!chargement && parcours && <ResultatVisite ref={refTitreResultat} parcours={parcours} onEffacer={effacer} />}

            {!chargement && !parcours && (
              <div className="space-y-4 p-5">
                {efface && (
                  <div className="flex flex-wrap items-center gap-3 rounded-md bg-surface-2 p-3 text-sm">
                    <span>Parcours effacé.</span>
                    <button ref={refRetablir} type="button" onClick={retablir} className="lien font-medium">
                      Rétablir
                    </button>
                  </div>
                )}
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[0.9375rem]">
                  <dt className="text-texte-2">Durée</dt>
                  <dd>{LIBELLES_DUREES[duree]}</dd>
                  <dt className="text-texte-2">Thèmes</dt>
                  <dd>{interets.length ? interets.map((i) => LIBELLES_INTERETS[i]).join(', ') : 'Surprise'}</dd>
                  <dt className="text-texte-2">Besoins</dt>
                  <dd>{besoins.length ? besoins.map((b) => LIBELLES_BESOINS[b]).join(', ') : 'Aucun'}</dd>
                  <dt className="text-texte-2">Œuvres</dt>
                  <dd className="tabular-nums">Environ {estimation}</dd>
                </dl>
                <p className="border-t border-dashed border-ligne pt-4 text-sm text-texte-2">
                  Votre parcours apparaîtra ici, puis s'allumera dans le couloir du temps.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}
