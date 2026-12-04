/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'wouter'
import { OEUVRES } from '@/data/oeuvres'
import { PHOTOS } from '@/data/photos'
import { SALLES_PAR_ID } from '@/data/salles'
import { ANNEE_PRESENT, estSouvenir } from '@/data/types'
import { LienAncre } from '@/components/lien-ancre'
import { publierAnnee } from '@/lib/annee'
import { mouvementActif, useMouvement } from '@/lib/mouvement'
import { paletteDe } from '@/lib/palettes'
import { useVisite } from '@/lib/visite'
import { cn } from '@/lib/utils'
import { Portail } from './portail'
import type { SceneCouloir } from './scene'
import './couloir.css'

const EVENEMENT_VISITE_3D = 'musee-2046:visite-3d'

export function lancerVisite3D(): void {
  window.dispatchEvent(new Event(EVENEMENT_VISITE_3D))
}

function anneeVersP(annee: number): number {
  return Math.min(1, Math.max(0, (annee - 2006) / 40))
}

function preferenceReduite(): boolean {
  return !mouvementActif()
}

function plusProche(annee: number): string | null {
  let meilleure = OEUVRES[0]
  for (const o of OEUVRES) if (Math.abs(o.annee - annee) < Math.abs(meilleure.annee - annee)) meilleure = o
  return Math.abs(meilleure.annee - annee) <= 1 ? meilleure.id : null
}

const TITRE = 'Quarante ans de réussites humaines.'
const P_ENTREE = 0.16
const ANNEE_ENTREE = Math.round(2006 + P_ENTREE * 40)

let introJouee = false

export function Couloir() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<SceneCouloir | null>(null)
  const refAnnee = useRef<HTMLSpanElement>(null)
  const refChiffres = useRef<HTMLParagraphElement>(null)
  const sautAnnee = useRef(false)
  const refGlissiere = useRef<HTMLInputElement>(null)
  const cible = useRef(0)
  const [entre, setEntre] = useState(false)
  const [epoque, setEpoque] = useState<'passe' | 'present' | 'futur'>('passe')
  const [procheId, setProcheId] = useState<string | null>(null)
  const [survol, setSurvol] = useState<string | null>(null)
  const [pret, setPret] = useState(false)
  const [sans3D, setSans3D] = useState(false)
  const [passage, setPassage] = useState(false)
  const [intro] = useState(() => !introJouee)
  const [, naviguer] = useLocation()
  const visite = useVisite()
  const mouvement = useMouvement()

  useEffect(() => {
    let annule = false
    let observateur: ResizeObserver | null = null
    let visibilite: IntersectionObserver | null = null
    ;(async () => {
      const module = await import('./scene')
      await Promise.all([
        document.fonts.load('800 116px "Archivo Variable"'),
        document.fonts.load('650 40px "Archivo Variable"'),
      ]).catch(() => undefined)
      if (annule || !canvas.current) return
      if (!module.webglDisponible()) {
        setSans3D(true)
        return
      }
      try {
        const s = new module.SceneCouloir({
          canvas: canvas.current,
          oeuvres: OEUVRES.map((o) => ({
            id: o.id,
            annee: o.annee,
            titre: o.titre,
            souvenir: estSouvenir(o),
            nettete: o.nettete,
            photo: PHOTOS[o.id] ? `/oeuvres/${o.id}-640.webp` : null,
          })),
          reduireMouvement: preferenceReduite(),
          surSurvol: setSurvol,
          surClic: (id) => naviguer(`/oeuvres/${id}`),
        })
        scene.current = s
        s.setProgression(cible.current)
        observateur = new ResizeObserver(([entree]) => {
          s.redimensionner(entree.contentRect.width, entree.contentRect.height)
        })
        observateur.observe(canvas.current)
        visibilite = new IntersectionObserver(([entree]) => s.setActif(entree.isIntersecting && !document.hidden))
        if (section.current) visibilite.observe(section.current)
        setPret(true)
      } catch {
        setSans3D(true)
      }
    })()
    return () => {
      annule = true
      observateur?.disconnect()
      visibilite?.disconnect()
      scene.current?.detruire()
      scene.current = null
    }
  }, [naviguer])

  useEffect(() => {
    function mesurer() {
      const el = section.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const parcours = el.offsetHeight - window.innerHeight
      const p = parcours > 0 ? Math.min(1, Math.max(0, -r.top / parcours)) : 0
      cible.current = p
      scene.current?.setProgression(p)
      if (refGlissiere.current) refGlissiere.current.value = String(Math.round(2006 + p * 40))
      setEntre(p > 0.04)
    }
    mesurer()
    window.addEventListener('scroll', mesurer, { passive: true })
    window.addEventListener('resize', mesurer)
    return () => {
      window.removeEventListener('scroll', mesurer)
      window.removeEventListener('resize', mesurer)
    }
  }, [pret, sans3D])

  useEffect(() => {
    if (sans3D) return
    let affichee = cible.current
    let derniere = -1
    let boucle = 0
    let avant = performance.now()
    let visible = true
    const image = (maintenant: number) => {
      const dt = Math.min(0.05, (maintenant - avant) / 1000)
      avant = maintenant
      if (sautAnnee.current) {
        sautAnnee.current = false
        affichee = cible.current
      }
      affichee = mouvement ? affichee + (cible.current - affichee) * Math.min(1, dt * 4) : cible.current
      const annee = Math.round(2006 + affichee * 40)
      if (annee !== derniere) {
        derniere = annee
        if (refAnnee.current) refAnnee.current.textContent = String(annee)
        setEpoque(annee > ANNEE_PRESENT ? 'futur' : annee === ANNEE_PRESENT ? 'present' : 'passe')
        setProcheId(plusProche(annee))
        publierAnnee(annee)
      }
      if (visible) boucle = requestAnimationFrame(image)
    }
    boucle = requestAnimationFrame(image)
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(boucle)
      if (visible) {
        avant = performance.now()
        derniere = -1
        boucle = requestAnimationFrame(image)
      } else {
        affichee = cible.current
        publierAnnee(null)
      }
    })
    if (section.current) obs.observe(section.current)
    return () => {
      cancelAnimationFrame(boucle)
      obs.disconnect()
      publierAnnee(null)
    }
  }, [mouvement, sans3D])

  useEffect(() => {
    introJouee = true
  }, [])

  useEffect(() => {
    scene.current?.setMouvement(mouvement)
  }, [mouvement, pret])

  useEffect(() => {
    scene.current?.setRoute(visite ? visite.etapes.map((e) => e.oeuvreId) : [])
  }, [visite, pret])

  function allerAP(p: number, doux = false) {
    const el = section.current
    if (!el) return
    const parcours = el.offsetHeight - window.innerHeight
    const haut = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: haut + p * parcours, behavior: doux && !preferenceReduite() ? 'smooth' : 'auto' })
  }

  function sauter() {
    setPassage(true)
    allerAP(P_ENTREE)
    cible.current = P_ENTREE
    sautAnnee.current = true
  }

  function arriver() {
    setPassage(false)
    refGlissiere.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    function visiter() {
      const etapes = visite?.etapes ?? []
      if (etapes.length === 0) return
      let i = 0
      let minuteur = 0
      const arreter = () => {
        window.clearTimeout(minuteur)
        window.removeEventListener('wheel', arreter)
        window.removeEventListener('touchstart', arreter)
        window.removeEventListener('keydown', arreter)
      }
      const suivante = () => {
        const o = OEUVRES.find((x) => x.id === etapes[i].oeuvreId)
        if (o) allerAP(anneeVersP(o.annee), true)
        i++
        if (i < etapes.length) minuteur = window.setTimeout(suivante, 2600)
        else arreter()
      }
      window.addEventListener('wheel', arreter, { passive: true })
      window.addEventListener('touchstart', arreter, { passive: true })
      window.addEventListener('keydown', arreter)
      suivante()
    }
    window.addEventListener(EVENEMENT_VISITE_3D, visiter)
    return () => window.removeEventListener(EVENEMENT_VISITE_3D, visiter)
  }, [visite])

  const proche = OEUVRES.find((o) => o.id === (survol ?? procheId)) ?? null
  const futur = epoque === 'futur'

  if (sans3D) {
    return (
      <section aria-labelledby="titre-page" className="contenu grain pt-32 pb-24 sm:pt-44">
        <p aria-hidden="true" className="chiffres flex justify-between text-[3rem] sm:text-[6rem]">
          <span>2006</span>
          <span className="text-accent">2026</span>
          <span className="chiffres-contour">2046</span>
        </p>
        <h1 id="titre-page" tabIndex={-1} className="titre-large mt-12 max-w-2xl text-[2.6rem] leading-[1.02] sm:text-[4rem]">
          Quarante ans de réussites humaines.
        </h1>
        <p className="mt-6 max-w-md text-lg text-texte-2">Vingt ans de faits vérifiés. Vingt ans de souvenirs du futur.</p>
        <LienAncre ancre="composer" className="bouton bouton-accent mt-10 no-underline">
          Composer ma visite
        </LienAncre>
      </section>
    )
  }

  return (
    <section ref={section} aria-labelledby="titre-page" className="relative h-[320svh] sm:h-[360svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={cn('absolute inset-0 size-full cursor-grab transition-opacity duration-1000', pret ? 'opacity-100' : 'opacity-0')}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-fond/80 via-transparent to-fond" />
        <div
          aria-hidden="true"
          className={cn(
            'voile-hero pointer-events-none absolute inset-0 transition-opacity',
            passage ? 'duration-0' : 'duration-1000',
            entre ? 'opacity-0' : 'opacity-100',
          )}
        />

        <div className={cn('pointer-events-none relative z-10 h-full', intro && 'entree')}>
          <div className="contenu pt-28 sm:pt-40">
            <div
              className={cn('max-w-2xl transition-opacity', passage ? 'duration-0' : 'duration-700', entre ? 'opacity-0' : 'opacity-100')}
              inert={entre || undefined}
            >
              <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.6rem] leading-[1] sm:text-[4.5rem]">
                <span className="sr-only">{TITRE}</span>
                <span aria-hidden="true">
                  {TITRE.split(' ').map((mot, i) => (
                    <Fragment key={i}>
                      {i > 0 && ' '}
                      <span className="entree-mot" style={{ '--i': i } as CSSProperties}>
                        <span>{mot}</span>
                      </span>
                    </Fragment>
                  ))}
                </span>
              </h1>
              <p className="entree-texte mt-6 max-w-md text-lg leading-relaxed text-texte-2">
                Vingt ans de faits vérifiés, de 2006 à 2026. Vingt ans de souvenirs du futur, jusqu'en 2046. Faites défiler pour
                avancer dans le temps.
              </p>
              <div className="pointer-events-auto mt-10 flex flex-wrap items-center gap-3">
                <LienAncre ancre="composer" className="bouton bouton-accent entree-bouton no-underline">
                  Composer ma visite
                </LienAncre>
                <Portail
                  actif={!entre}
                  intro={intro}
                  arrivee={ANNEE_ENTREE}
                  compteur={refChiffres}
                  surSaut={sauter}
                  surArrivee={arriver}
                />
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0">
            <div className="contenu pb-6 sm:pb-12">
              <div
                className={cn(
                  'grid items-end gap-x-10 gap-y-4 transition-opacity sm:grid-cols-[auto_minmax(0,1fr)]',
                  passage ? 'duration-0' : 'duration-700',
                  entre ? 'opacity-100' : 'opacity-0',
                )}
                inert={!entre || undefined}
              >
                <p ref={refChiffres} aria-hidden="true" className={cn('chiffres text-[4.5rem] sm:text-[8rem]', futur && 'chiffres-contour')}>
                  <span ref={refAnnee}>2006</span>
                </p>
                <div className="min-h-[6.5rem] sm:pb-3">
                  {proche && (
                    <div key={proche.id} className="fondu pointer-events-auto max-w-md">
                      <p className="text-sm text-texte-2">
                        <span style={{ color: paletteDe(proche.id).texte }}>{SALLES_PAR_ID[proche.salle].nom}</span>
                        <span aria-hidden="true"> / </span>
                        {estSouvenir(proche) ? 'Souvenir du futur' : 'Fait vérifié'}
                      </p>
                      <p className="mt-1.5 text-xl leading-snug font-semibold text-balance sm:text-2xl">{proche.titre}</p>
                      <Link href={`/oeuvres/${proche.id}`} className="lien mt-2 inline-block text-[0.9375rem]">
                        Voir l'œuvre
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <label
                className={cn('entree-frise pointer-events-auto mt-6 block transition-opacity duration-700', entre ? 'opacity-100' : 'opacity-60')}
              >
                <span className="sr-only">Année affichée dans le couloir</span>
                <input
                  ref={refGlissiere}
                  type="range"
                  min={2006}
                  max={2046}
                  step={1}
                  defaultValue={2006}
                  onChange={(e) => allerAP(anneeVersP(Number(e.target.value)))}
                  className="glissiere-temps w-full"
                />
              </label>
              <div aria-hidden="true" className="entree-frise mt-2 flex justify-between text-xs text-texte-2">
                <span>2006</span>
                <span className={epoque === 'present' ? 'text-accent' : ''}>2026, aujourd'hui</span>
                <span>2046</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
