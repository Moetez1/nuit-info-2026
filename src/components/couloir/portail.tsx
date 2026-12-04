/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { mouvementActif, useMouvement } from '@/lib/mouvement'
import { lancerPassage } from './passage'
import { BOUTON, dessinerTunnel, positionStatique } from './tunnel'
import './portail.css'

const REPOS = 0.55
const SURVOL = 3.4
const INTRO = 9
export const DELAI_INTRO = 900

interface PropsPortail {
  actif: boolean
  intro: boolean
  arrivee: number
  compteur: RefObject<HTMLElement | null>
  surSaut: () => void
  surArrivee: () => void
}

interface Moteur {
  relancer: () => void
  entrer: () => void
}

export function Portail({ actif, intro, arrivee, compteur, surSaut, surArrivee }: PropsPortail) {
  const bouton = useRef<HTMLButtonElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const mouvement = useMouvement()
  const reglage = useRef({ actif, mouvement })
  const rappels = useRef({ surSaut, surArrivee, arrivee, compteur })
  const moteur = useRef<Moteur | null>(null)
  const introInitiale = useRef(intro)

  useLayoutEffect(() => {
    rappels.current = { surSaut, surArrivee, arrivee, compteur }
  })

  useEffect(() => {
    reglage.current = { actif, mouvement }
    moteur.current?.relancer()
  }, [actif, mouvement])

  useEffect(() => {
    const b = bouton.current
    const c = toile.current
    const ctx = c?.getContext('2d')
    if (!b || !c || !ctx) return

    let largeur = 0
    let hauteur = 0
    let echelle = 1
    let position = introInitiale.current ? 0 : positionStatique() - 1.5
    let vitesse = REPOS
    let eclat = 0
    let ox = 0
    let oy = 0
    let temps = 0
    let boucle = 0
    let avant = performance.now()
    let visible = true
    let survol = false
    let focus = false
    let enVol = false
    let pointeur: { x: number; y: number } | null = null
    let rect = b.getBoundingClientRect()
    let rectSale = false
    const debutIntro = introInitiale.current && mouvementActif() ? performance.now() + DELAI_INTRO : 0
    let opacite = debutIntro ? 0 : 1

    const tourne = () => reglage.current.actif && reglage.current.mouvement && visible && !document.hidden

    function peindre(statique: boolean) {
      if (!largeur || !ctx || !c) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, c.width, c.height)
      const centre = { cx: largeur / 2, cy: hauteur / 2, dl: largeur / 2, dh: hauteur / 2, echelle }
      if (statique) {
        dessinerTunnel(
          ctx,
          { ...centre, vx: largeur / 2, vy: hauteur / 2 },
          BOUTON,
          { position: positionStatique(), vitesse: 0, eclat: 0, opacite: 1 },
        )
      } else {
        dessinerTunnel(
          ctx,
          { ...centre, vx: largeur / 2 + ox, vy: hauteur / 2 + oy },
          BOUTON,
          { position, vitesse, eclat, opacite },
        )
      }
    }

    function image(maintenant: number) {
      boucle = 0
      const dt = Math.min(0.05, Math.max(0, (maintenant - avant) / 1000))
      avant = maintenant
      temps += dt
      if (debutIntro && maintenant < debutIntro) {
        vitesse = INTRO
      } else {
        opacite = Math.min(1, opacite + dt * 3)
        const vague = pointeur ? 0 : Math.pow(Math.max(0, Math.sin(temps * 0.9)), 12) * 1.8
        const vise = survol || focus || enVol ? SURVOL : REPOS + vague
        vitesse += (vise - vitesse) * Math.min(1, dt * (vise > vitesse ? 1.8 : 1.5))
      }
      eclat = Math.max(0, eclat - dt * 2.2)
      position += vitesse * dt

      let cibleX: number
      let cibleY: number
      if (pointeur) {
        if (rectSale) {
          rect = b!.getBoundingClientRect()
          rectSale = false
        }
        const dx = (pointeur.x - (rect.left + rect.width / 2)) / Math.max(1, rect.width)
        const dy = (pointeur.y - (rect.top + rect.height / 2)) / Math.max(1, rect.height)
        cibleX = Math.tanh(dx * 1.1) * 0.3 * largeur
        cibleY = Math.tanh(dy * 0.4) * 0.34 * hauteur
      } else {
        cibleX = Math.sin(temps * 0.45) * 0.17 * largeur
        cibleY = Math.sin(temps * 0.31 + 1.3) * 0.24 * hauteur
      }
      const k = Math.min(1, dt * 3.2)
      ox += (cibleX - ox) * k
      oy += (cibleY - oy) * k
      peindre(false)
      if (tourne()) boucle = requestAnimationFrame(image)
    }

    function relancer() {
      if (tourne()) {
        if (!boucle) {
          avant = performance.now()
          boucle = requestAnimationFrame(image)
        }
      } else {
        cancelAnimationFrame(boucle)
        boucle = 0
        if (!reglage.current.mouvement) peindre(true)
      }
    }

    function mesurer(l: number, h: number) {
      if (!c) return
      if (c.width !== l) c.width = l
      if (c.height !== h) c.height = h
      largeur = l
      hauteur = h
      const rc = c.getBoundingClientRect()
      echelle = rc.width > 0 ? l / rc.width : 1
      rect = b!.getBoundingClientRect()
      peindre(!reglage.current.mouvement)
    }

    const taille = new ResizeObserver(([entree]) => {
      const brut = window.devicePixelRatio || 1
      const ratio = Math.min(brut, 2)
      const boite = entree.devicePixelContentBoxSize?.[0]
      const exact = boite && brut <= 2
      mesurer(
        exact ? boite.inlineSize : Math.round(entree.contentRect.width * ratio),
        exact ? boite.blockSize : Math.round(entree.contentRect.height * ratio),
      )
    })
    try {
      taille.observe(c, { box: 'device-pixel-content-box' })
    } catch {
      taille.observe(c)
    }

    const vue = new IntersectionObserver(([entree]) => {
      visible = entree.isIntersecting
      relancer()
    })
    vue.observe(b)

    const surVisibilite = () => relancer()
    const surDefilement = () => {
      rectSale = true
    }
    const surPointeur = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      pointeur = { x: e.clientX, y: e.clientY }
    }
    const surEntree = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') survol = true
    }
    const surSortie = () => {
      survol = false
    }
    const appuyer = () => {
      eclat = 1
      vitesse = Math.max(vitesse, SURVOL) + 4
    }
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') appuyer()
    }
    const surFocus = () => {
      focus = b.matches(':focus-visible')
    }
    const surFlou = () => {
      focus = false
    }

    document.addEventListener('visibilitychange', surVisibilite)
    window.addEventListener('scroll', surDefilement, { passive: true })
    window.addEventListener('resize', surDefilement)
    window.addEventListener('pointermove', surPointeur, { passive: true })
    b.addEventListener('pointerenter', surEntree)
    b.addEventListener('pointerleave', surSortie)
    b.addEventListener('pointerdown', appuyer)
    b.addEventListener('keydown', surTouche)
    b.addEventListener('focus', surFocus)
    b.addEventListener('blur', surFlou)

    function entrer() {
      if (enVol) return
      if (!mouvementActif() || !c) {
        rappels.current.surSaut()
        rappels.current.surArrivee()
        return
      }
      enVol = true
      eclat = 1
      const r = c.getBoundingClientRect()
      lancerPassage(
        {
          rect: r,
          vx: r.left + (largeur / 2 + ox) / echelle,
          vy: r.top + (hauteur / 2 + oy) / echelle,
          position,
          vitesse: Math.max(vitesse, 4),
          arrivee: rappels.current.arrivee,
          compteur: rappels.current.compteur.current,
        },
        () => rappels.current.surSaut(),
        () => {
          enVol = false
          rappels.current.surArrivee()
        },
      )
    }

    moteur.current = { relancer, entrer }
    relancer()

    return () => {
      cancelAnimationFrame(boucle)
      boucle = 0
      moteur.current = null
      taille.disconnect()
      vue.disconnect()
      document.removeEventListener('visibilitychange', surVisibilite)
      window.removeEventListener('scroll', surDefilement)
      window.removeEventListener('resize', surDefilement)
      window.removeEventListener('pointermove', surPointeur)
      b.removeEventListener('pointerenter', surEntree)
      b.removeEventListener('pointerleave', surSortie)
      b.removeEventListener('pointerdown', appuyer)
      b.removeEventListener('keydown', surTouche)
      b.removeEventListener('focus', surFocus)
      b.removeEventListener('blur', surFlou)
    }
  }, [])

  function surClic() {
    if (moteur.current) moteur.current.entrer()
    else {
      rappels.current.surSaut()
      rappels.current.surArrivee()
    }
  }

  return (
    <button ref={bouton} type="button" onClick={surClic} className="bouton portail">
      <canvas ref={toile} aria-hidden="true" className="portail-toile" />
      <span className="portail-texte">
        Entrer dans le couloir
      </span>
    </button>
  )
}
