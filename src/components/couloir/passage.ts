/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { ANNEE_PRESENT } from '@/data/types'
import {
  ACCENT,
  BOUTON,
  ECRAN,
  FOND,
  LONGUEUR,
  PROCHE,
  anneeAuSeuil,
  dessinerTunnel,
  positionPourAnnee,
  type Reglages,
} from './tunnel'

export interface Depart {
  rect: DOMRect
  vx: number
  vy: number
  position: number
  vitesse: number
  arrivee: number
  compteur: HTMLElement | null
}

const DUREE = 940
const OUVERTURE = 0.28
const SAUT = 0.56
const PERCEE = 0.58
const TRAJET_MIN = 3.2

function adoucir(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function entrer(x: number): number {
  return x * x * x
}

function borne(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

function melange(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function modulo(a: number, b: number): number {
  return ((a % b) + b) % b
}

let enCours = false

export function lancerPassage(depart: Depart, surSaut: () => void, surFin: () => void): void {
  if (enCours) return
  const toile = document.createElement('canvas')
  toile.className = 'passage-toile'
  toile.setAttribute('aria-hidden', 'true')
  const ctx = toile.getContext('2d')
  if (!ctx) {
    surSaut()
    surFin()
    return
  }
  enCours = true
  document.body.appendChild(toile)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const largeur = document.documentElement.clientWidth
  const hauteur = window.innerHeight
  toile.width = Math.round(largeur * dpr)
  toile.height = Math.round(hauteur * dpr)
  const r = depart.rect

  let compteur: HTMLElement | null = null
  let chiffres: HTMLElement | null = null
  const source = depart.compteur
  const placer = () => {
    if (!compteur || !source) return
    const rs = source.getBoundingClientRect()
    compteur.style.left = `${rs.left}px`
    compteur.style.top = `${rs.top}px`
    compteur.style.width = `${rs.width}px`
  }
  if (source) {
    compteur = source.cloneNode(true) as HTMLElement
    compteur.removeAttribute('id')
    compteur.setAttribute('aria-hidden', 'true')
    compteur.classList.add('passage-annee')
    chiffres = compteur.querySelector('span') ?? compteur
    placer()
    document.body.appendChild(compteur)
  }

  const depuis = depart.position
  let trajet = modulo(positionPourAnnee(depart.arrivee) - depuis, LONGUEUR)
  if (trajet < TRAJET_MIN) trajet += LONGUEUR
  const duree1 = (SAUT * DUREE) / 1000
  const elan0 = Math.min(depart.vitesse * duree1, trajet * 0.5)
  const course = (u: number) => {
    const a = adoucir(Math.pow(u, 0.72))
    return depuis + trajet * a + elan0 * u * Math.pow(1 - u, 3)
  }
  const arrivee = depuis + trajet

  let position = depuis
  let vitesse = depart.vitesse
  let saute = false
  let derniere = -1
  const debut = performance.now()
  let tempsSaut = 0

  const finir = () => {
    if (!saute) surSaut()
    toile.remove()
    compteur?.remove()
    enCours = false
    surFin()
  }

  const image = (maintenant: number) => {
    const p = borne((maintenant - debut) / DUREE)
    const o = adoucir(borne(p / OUVERTURE))

    if (p < SAUT) {
      const u = p / SAUT
      const suivante = course(Math.min(1, u + 0.01))
      const precedente = course(Math.max(0, u - 0.01))
      position = course(u)
      vitesse = Math.max(0, (suivante - precedente) / (0.02 * duree1))
    } else {
      if (!tempsSaut) tempsSaut = maintenant
      const t = (maintenant - tempsSaut) / 1000
      position = arrivee + 0.9 * t * t + 0.3 * t
      vitesse = 1.8 * t + 0.3
    }

    const x0 = melange(r.left, 0, o) * dpr
    const y0 = melange(r.top, 0, o) * dpr
    const x1 = melange(r.right, largeur, o) * dpr
    const y1 = melange(r.bottom, hauteur, o) * dpr
    const vx = melange(depart.vx, largeur / 2, o) * dpr
    const vy = melange(depart.vy, hauteur / 2, o) * dpr
    const reglages: Reglages = {
      loin: melange(BOUTON.loin, ECRAN.loin, o),
      trainees: Math.round(melange(BOUTON.trainees, ECRAN.trainees, o)),
      tiret: melange(BOUTON.tiret, ECRAN.tiret, o),
    }
    const q = borne((p - PERCEE) / (1 - PERCEE))
    const voile = 1 - entrer(q)
    const lignes = 1 - q * q

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, toile.width, toile.height)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x0, y0, x1 - x0, y1 - y0)
    let trou: [number, number, number, number] | null = null
    if (q > 0) {
      const z = melange(7.5, PROCHE * 0.92, Math.pow(q, 0.75))
      const dl = (x1 - x0) / 2 / z
      const dh = (y1 - y0) / 2 / z
      trou = [vx - dl, vy - dh, vx + dl, vy + dh]
      ctx.rect(trou[0], trou[1], trou[2] - trou[0], trou[3] - trou[1])
    }
    ctx.clip('evenodd')
    ctx.globalAlpha = voile
    ctx.fillStyle = FOND
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    ctx.globalAlpha = 1
    dessinerTunnel(
      ctx,
      { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, dl: (x1 - x0) / 2, dh: (y1 - y0) / 2, vx, vy, echelle: dpr },
      reglages,
      { position, vitesse, eclat: 0.6 * Math.max(0, 1 - p / OUVERTURE), opacite: lignes },
    )
    ctx.restore()

    const trait = Math.max(1, Math.round(dpr))
    ctx.lineWidth = trait
    if (o < 1) {
      ctx.globalAlpha = 1 - o
      ctx.strokeStyle = ACCENT
      ctx.strokeRect(x0 + trait / 2, y0 + trait / 2, x1 - x0 - trait, y1 - y0 - trait)
    }
    if (trou) {
      ctx.globalAlpha = lignes
      ctx.strokeStyle = ACCENT
      ctx.strokeRect(Math.round(trou[0]) + trait / 2, Math.round(trou[1]) + trait / 2, trou[2] - trou[0], trou[3] - trou[1])
    }
    ctx.globalAlpha = 1

    if (compteur && chiffres) {
      const annee = p < SAUT ? anneeAuSeuil(Math.min(position, arrivee - 0.002)) : depart.arrivee
      if (annee !== derniere) {
        derniere = annee
        chiffres.textContent = String(annee)
        compteur.classList.toggle('chiffres-contour', annee > ANNEE_PRESENT)
      }
      compteur.style.opacity = String(borne((p - 0.14) / 0.12))
      if (saute) placer()
    }

    if (!saute && p >= SAUT) {
      saute = true
      surSaut()
    }
    if (p < 1) requestAnimationFrame(image)
    else finir()
  }
  requestAnimationFrame(image)
}
