/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { OEUVRES } from '@/data/oeuvres'
import { ANNEE_PRESENT } from '@/data/types'
import { PALETTES_SALLES } from '@/lib/palettes'

export const FOND = '#0b1020'
export const ACCENT = '#f5c85a'
const NEUTRE = '#6e7898'
const TEXTE = '#eef0f6'
const RAIL = '163, 172, 197'

interface Panneau {
  cote: -1 | 1
  couleur: string
}

interface Porte {
  couleur: string
  futur: boolean
  present: boolean
  vide: boolean
  panneaux: Panneau[]
}

const PORTES: Porte[] = Array.from({ length: 41 }, (_, i) => {
  const annee = 2006 + i
  const ici = OEUVRES.filter((o) => o.annee === annee)
  return {
    couleur: annee === ANNEE_PRESENT ? ACCENT : ici.length ? PALETTES_SALLES[ici[0].salle].principale : NEUTRE,
    futur: annee > ANNEE_PRESENT,
    present: annee === ANNEE_PRESENT,
    vide: ici.length === 0 && annee !== ANNEE_PRESENT,
    panneaux: ici.map((o, k) => ({ cote: (i + k) % 2 === 0 ? -1 : 1, couleur: PALETTES_SALLES[o.salle].principale })),
  }
})

export const ESPACEMENT = 0.3
export const PROCHE = 0.86
export const LONGUEUR = PORTES.length * ESPACEMENT

function alea(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

interface Trainee {
  x: number
  y: number
  d: number
  couleur: string
}

const COULEURS_TRAINEES = [TEXTE, TEXTE, TEXTE, ...Object.values(PALETTES_SALLES).map((p) => p.principale), ACCENT]

const TRAINEES: Trainee[] = Array.from({ length: 120 }, (_, i) => {
  const u = alea(i + 1) * 4
  const cote = Math.floor(u)
  const f = u - cote
  const x = cote === 0 ? -1 + 2 * f : cote === 1 ? 1 : cote === 2 ? 1 - 2 * f : -1
  const y = cote === 0 ? -1 : cote === 1 ? -1 + 2 * f : cote === 2 ? 1 : 1 - 2 * f
  return { x, y, d: alea(i + 301) * LONGUEUR, couleur: COULEURS_TRAINEES[Math.floor(alea(i + 607) * COULEURS_TRAINEES.length)] }
})

const RAILS: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
  [-0.6, 1],
  [-0.2, 1],
  [0.2, 1],
  [0.6, 1],
  [-0.6, -1],
  [-0.2, -1],
  [0.2, -1],
  [0.6, -1],
  [-1, 0.4],
  [1, 0.4],
  [-1, -0.4],
  [1, -0.4],
]

export interface Vue {
  cx: number
  cy: number
  dl: number
  dh: number
  vx: number
  vy: number
  echelle: number
}

export interface Reglages {
  loin: number
  trainees: number
  tiret: number
}

export interface Instant {
  position: number
  vitesse: number
  eclat: number
  opacite: number
}

export const BOUTON: Reglages = { loin: 6.2, trainees: 56, tiret: 4 }
export const ECRAN: Reglages = { loin: 9, trainees: 120, tiret: 9 }

export function positionPourAnnee(annee: number): number {
  return (annee - 2006) * ESPACEMENT - (1 - PROCHE)
}

export function anneeAuSeuil(position: number): number {
  const k = Math.ceil((position + (1 - PROCHE) - 0.001) / ESPACEMENT)
  return 2006 + modulo(k, PORTES.length)
}

export function positionStatique(): number {
  return positionPourAnnee(ANNEE_PRESENT) - 4
}

function borne(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

function modulo(a: number, b: number): number {
  return ((a % b) + b) % b
}

const ordre: { i: number; z: number }[] = PORTES.map((_, i) => ({ i, z: 0 }))

export function dessinerTunnel(ctx: CanvasRenderingContext2D, v: Vue, r: Reglages, t: Instant) {
  const e = v.echelle
  const trait = Math.max(1, Math.round(e))
  const zoom = 1 + t.eclat * 0.1
  const X = (x: number, z: number) => v.vx + ((v.cx + x * v.dl - v.vx) * zoom) / z
  const Y = (y: number, z: number) => v.vy + ((v.cy + y * v.dh - v.vy) * zoom) / z
  const brume = (z: number) => {
    const a = borne((r.loin - z) / (r.loin - 1))
    return a * a * (3 - 2 * a)
  }
  const net = (n: number) => Math.round(n - trait / 2) + trait / 2
  const elan = borne((t.vitesse - 1.6) / 6)

  ctx.save()
  ctx.lineWidth = trait
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'

  const inverse = 1 / PROCHE - 1 / r.loin
  const etapes = [PROCHE, 1.15, 1.6, 2.2, 3, r.loin]
  for (const [x, y] of RAILS) {
    const x0 = X(x, PROCHE)
    const y0 = Y(y, PROCHE)
    const g = ctx.createLinearGradient(x0, y0, X(x, r.loin), Y(y, r.loin))
    const fort = Math.abs(x) === 1 && Math.abs(y) === 1 ? 0.42 : 0.2
    for (const z of etapes) {
      if (z > r.loin) continue
      g.addColorStop(borne((1 / PROCHE - 1 / z) / inverse), `rgba(${RAIL}, ${(fort * brume(z) * t.opacite).toFixed(3)})`)
    }
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(X(x, r.loin), Y(y, r.loin))
    ctx.stroke()
  }

  for (const o of ordre) o.z = PROCHE + modulo(o.i * ESPACEMENT - t.position, LONGUEUR)
  ordre.sort((a, b) => b.z - a.z)

  const tiret = [r.tiret * e, r.tiret * 0.8 * e]
  for (const { i, z } of ordre) {
    if (z >= r.loin) continue
    const porte = PORTES[i]
    const b = brume(z) * t.opacite
    if (b < 0.005) continue

    for (const p of porte.panneaux) {
      const z1 = z + ESPACEMENT * 0.16
      const z2 = z + ESPACEMENT * 0.84
      const bp = brume(z2) * t.opacite
      ctx.beginPath()
      ctx.moveTo(X(p.cote, z1), Y(-0.55, z1))
      ctx.lineTo(X(p.cote, z2), Y(-0.55, z2))
      ctx.lineTo(X(p.cote, z2), Y(0.35, z2))
      ctx.lineTo(X(p.cote, z1), Y(0.35, z1))
      ctx.closePath()
      ctx.setLineDash(porte.futur ? tiret : [])
      ctx.globalAlpha = bp * 0.16
      ctx.fillStyle = p.couleur
      ctx.fill()
      ctx.globalAlpha = bp * 0.75
      ctx.strokeStyle = p.couleur
      ctx.stroke()
    }

    const zs = Math.min(z + ESPACEMENT, r.loin)
    ctx.setLineDash(porte.futur ? tiret : [])
    ctx.globalAlpha = b * (porte.futur ? 0.85 : 0.5)
    ctx.strokeStyle = porte.futur ? ACCENT : TEXTE
    ctx.beginPath()
    ctx.moveTo(X(0, z), Y(1, z))
    ctx.lineTo(X(0, zs), Y(1, zs))
    ctx.stroke()

    const x0 = net(X(-1, z))
    const x1 = net(X(1, z))
    const y0 = net(Y(-1, z))
    const y1 = net(Y(1, z))
    const calme = 1 - elan * 0.6
    ctx.globalAlpha = b * calme * (porte.present ? 1 : porte.vide ? 0.42 : 0.9)
    ctx.strokeStyle = porte.couleur
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0)
    if (porte.present) {
      const m = 4 * trait
      if (y1 - y0 > 80 * e) ctx.strokeRect(x0 + m, y0 + m, x1 - x0 - 2 * m, y1 - y0 - 2 * m)
    }
    if (t.eclat > 0.01) {
      ctx.globalAlpha = b * t.eclat
      ctx.strokeStyle = ACCENT
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0)
    }
  }

  if (elan > 0.005) {
    ctx.setLineDash([])
    const queue = Math.min(2.6, t.vitesse * 0.075)
    for (let j = 0; j < r.trainees; j++) {
      const s = TRAINEES[j]
      const z = PROCHE + modulo(s.d - t.position, LONGUEUR)
      if (z >= r.loin) continue
      const b = brume(z) * elan * t.opacite
      if (b < 0.01) continue
      const zq = z + queue
      ctx.globalAlpha = b * 0.9
      ctx.strokeStyle = s.couleur
      ctx.beginPath()
      ctx.moveTo(X(s.x, z), Y(s.y, z))
      ctx.lineTo(X(s.x, zq), Y(s.y, zq))
      ctx.stroke()
    }
  }

  ctx.restore()
}
