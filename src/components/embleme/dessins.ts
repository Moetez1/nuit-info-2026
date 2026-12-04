/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { FOND, type Palette } from '@/lib/couleurs'

type Point = [number, number]

export interface Pinceau {
  ctx: CanvasRenderingContext2D
  t: number
  p: Palette
  alea: (i: number) => number
}

const TAU = Math.PI * 2
const borne = (x: number) => Math.min(1, Math.max(0, x))
const doux = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * borne(x))
const fenetre = (t: number, a: number, b: number) => borne((t - a) / (b - a))
const allerRetour = (t: number) => 0.5 - 0.5 * Math.cos(TAU * t)
const enveloppe = (t: number) => doux(fenetre(t, 0, 0.08)) * (1 - doux(fenetre(t, 0.9, 1)))

export function generateur(texte: string): (i: number) => number {
  let h = 2166136261
  for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const base = h >>> 0
  return (i: number) => {
    let x = (base + Math.imul(i + 1, 0x9e3779b1)) >>> 0
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296
  }
}

function avecAlpha(hex: string, a: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function chemin(ctx: CanvasRenderingContext2D, pts: Point[], fermer = false) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  if (fermer) ctx.closePath()
}

function rond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0, r), 0, TAU)
}

function surSol(x: number): number {
  return 128 - Math.sqrt(Math.max(0, 70 * 70 - (x - 50) * (x - 50)))
}

const PLI: Point[] = [
  [30, 38],
  [40, 30],
  [53, 31],
  [62, 40],
  [58, 52],
  [46, 54],
  [38, 64],
  [48, 73],
  [61, 68],
]

const DESSINS: Record<string, (pinceau: Pinceau) => void> = {
  'microcredit-grameen': ({ ctx, t, p }) => {
    const n = 12
    const k = Math.floor(t * n)
    const f = t * n - k
    const fin = 1 - doux(fenetre(t, 0.88, 1))
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2
      const x = 50 + Math.cos(a) * 30
      const y = 50 + Math.sin(a) * 30
      const allume = (i < k || (i === k && f > 0.6)) && fin > 0
      ctx.globalAlpha = allume ? 0.35 * fin : 0.12
      ctx.strokeStyle = p.compagne
      ctx.lineWidth = 0.7
      chemin(ctx, [[50, 50], [x, y]])
      ctx.stroke()
      if (allume) {
        ctx.globalAlpha = fin
        ctx.fillStyle = p.principale
        rond(ctx, x, y, 3.2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = p.compagne
      ctx.lineWidth = 1
      rond(ctx, x, y, allume ? 2.6 + 2.9 * fin : 2.6)
      ctx.stroke()
    }
    const a = (k / n) * TAU - Math.PI / 2
    const d = doux(f / 0.6) * 30
    const x = 50 + Math.cos(a) * d
    const y = 50 + Math.sin(a) * d
    ctx.globalAlpha = fin
    ctx.fillStyle = p.principale
    rond(ctx, x, y, 2.4)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.4
    rond(ctx, 50, 50, 6)
    ctx.stroke()
  },

  'foldit-joueurs-proteine': ({ ctx, t, p }) => {
    const g = allerRetour(t)
    const pts = PLI.map(([fx, fy], i): Point => {
      const lx = 16 + i * 8.5
      const ly = 50 + Math.sin(TAU * (t + i * 0.11)) * 3
      const q = doux(g * 1.35 - i * 0.04)
      return [lx + (fx - lx) * q, ly + (fy - ly) * q]
    })
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1.6
    chemin(ctx, pts)
    ctx.stroke()
    pts.forEach(([x, y], i) => {
      ctx.fillStyle = i % 3 === 0 ? p.principale : p.profonde
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 1
      rond(ctx, x, y, i % 3 === 0 ? 3.4 : 2.6)
      ctx.fill()
      ctx.stroke()
    })
  },

  'boson-de-higgs': ({ ctx, t, p, alea }) => {
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.6
    ctx.globalAlpha = 0.35
    for (const r of [14, 26, 38]) {
      rond(ctx, 50, 50, r)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (t < 0.3) {
      const d = (1 - doux(fenetre(t, 0, 0.3))) * 44
      for (const s of [-1, 1]) {
        ctx.fillStyle = p.principale
        rond(ctx, 50 + s * d, 50, 1.8)
        ctx.fill()
        ctx.globalAlpha = 0.45
        ctx.strokeStyle = p.principale
        ctx.lineWidth = 0.8
        chemin(ctx, [[50 + s * (d + 14), 50], [50 + s * d, 50]])
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      return
    }
    const e = doux(fenetre(t, 0.3, 0.72))
    const fondu = 1 - doux(fenetre(t, 0.72, 1))
    for (let j = 0; j < 9; j++) {
      const photon = j < 2
      const a = photon ? 0.55 + j * Math.PI : alea(j) * TAU
      const courbe = photon ? 0 : (alea(j + 20) - 0.5) * 0.07
      const longueur = (photon ? 44 : 16 + alea(j + 40) * 24) * e
      const pts: Point[] = []
      for (let r = 0; r <= longueur; r += 1.5) pts.push([50 + Math.cos(a + courbe * r) * r, 50 + Math.sin(a + courbe * r) * r])
      if (pts.length < 2) continue
      ctx.globalAlpha = fondu
      ctx.strokeStyle = photon ? p.principale : p.compagne
      ctx.lineWidth = photon ? 1.8 : 0.9
      chemin(ctx, pts)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  },

  'crispr-cas9': ({ ctx, t, p }) => {
    const ouverture = 7 * allerRetour(t)
    const brin = (dephase: number) => {
      const pts: Point[] = []
      for (let x = 2; x <= 98; x += 1) pts.push([x, 50 + Math.sin((x / 40) * TAU + t * TAU + dephase) * 13])
      return [pts.filter(([x]) => x < 50 - ouverture), pts.filter(([x]) => x > 50 + ouverture)]
    }
    for (let x = 5; x <= 95; x += 4.5) {
      if (Math.abs(x - 50) < ouverture + 1) continue
      const ph = (x / 40) * TAU + t * TAU
      const pres = Math.abs(x - 50) < 16
      ctx.globalAlpha = 0.3 + 0.45 * Math.abs(Math.cos(ph))
      ctx.strokeStyle = pres ? p.principale : p.compagne
      ctx.lineWidth = pres ? 1.4 : 0.9
      chemin(ctx, [[x, 50 + Math.sin(ph) * 13], [x, 50 - Math.sin(ph) * 13]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ;[0, Math.PI].forEach((d, i) => {
      for (const morceau of brin(d)) {
        if (morceau.length < 2) continue
        ctx.strokeStyle = i === 0 ? p.principale : p.compagne
        ctx.lineWidth = 1.8
        chemin(ctx, morceau)
        ctx.stroke()
      }
    })
    const serre = 1 - 0.12 * allerRetour(t)
    ctx.fillStyle = avecAlpha(p.texte, 0.1)
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.ellipse(50, 50, 10 * serre, 21, 0, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.globalAlpha = 0.6
    ctx.beginPath()
    ctx.ellipse(50, 50, 6 * serre, 15, 0, 0, TAU)
    ctx.stroke()
    ctx.globalAlpha = 1
  },

  'cartographie-haiyan': ({ ctx, t, p, alea }) => {
    const env = enveloppe(t)
    const f = doux(fenetre(t, 0.05, 0.8))
    ctx.save()
    ctx.translate(50, 50)
    ctx.rotate(-t * TAU)
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.4 * (1 - 0.75 * f * env)
    const spirale: Point[] = []
    for (let a = 0; a < TAU * 3; a += 0.15) spirale.push([Math.cos(a) * (2 + a * 2.2), Math.sin(a) * (2 + a * 2.2)])
    chemin(ctx, spirale)
    ctx.stroke()
    ctx.restore()
    const n = 7
    const c = 9.2
    const o = 50 - (n * c) / 2
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const k = i * n + j
        const x = o + i * c
        const y = o + j * c
        ctx.strokeStyle = p.compagne
        ctx.lineWidth = 0.4
        ctx.globalAlpha = 0.45
        ctx.strokeRect(x + 0.6, y + 0.6, c - 1.2, c - 1.2)
        if (alea(k) < f) {
          ctx.globalAlpha = env * (0.25 + 0.55 * alea(k + 60))
          ctx.fillStyle = p.principale
          ctx.fillRect(x + 0.6, y + 0.6, c - 1.2, c - 1.2)
          if (alea(k + 120) > 0.82) {
            ctx.globalAlpha = env
            ctx.fillStyle = p.texte
            rond(ctx, x + c / 2, y + c / 2, 1.3)
            ctx.fill()
          }
        }
      }
    }
    ctx.globalAlpha = 1
  },

  'philae-comete': ({ ctx, t, p }) => {
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.7
    for (let i = 0; i < 6; i++) {
      const y = 56 + (i - 2.5) * 4
      const d = (t * 2 + i * 0.17) % 1
      ctx.globalAlpha = 0.55 * Math.sin(Math.PI * d)
      chemin(ctx, [[34 - d * 26, y + d * 2], [22 - d * 26, y + d * 3]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.save()
    ctx.translate(52, 62)
    ctx.rotate(-0.25 + Math.sin(TAU * t) * 0.05)
    const corps = ctx.createLinearGradient(-20, -16, 16, 16)
    corps.addColorStop(0, p.principale)
    corps.addColorStop(0.55, p.compagne)
    corps.addColorStop(1, p.profonde)
    ctx.fillStyle = corps
    ctx.beginPath()
    ctx.ellipse(-6, 4, 15, 11, 0.3, 0, TAU)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(10, -7, 10, 8, -0.4, 0, TAU)
    ctx.fill()
    ctx.fillStyle = avecAlpha(p.profonde, 0.7)
    for (const [cx, cy, r] of [
      [-10, 6, 2.2],
      [-2, 9, 1.4],
      [-14, -1, 1.2],
      [12, -4, 1.6],
      [4, 1, 1],
    ]) {
      rond(ctx, cx, cy, r)
      ctx.fill()
    }
    ctx.restore()
    const desc = doux(fenetre(t, 0.05, 0.45))
    const rebond = fenetre(t, 0.45, 0.62)
    let x = 82 + (58 - 82) * desc
    let y = 12 + (50.5 - 12) * desc
    if (rebond > 0) {
      x = 58 + rebond * 5
      y = 50.5 - Math.sin(Math.PI * rebond) * 9 + rebond * 1.5
    }
    ctx.globalAlpha = enveloppe(t)
    if (desc < 1) {
      ctx.setLineDash([1.5, 2.5])
      ctx.strokeStyle = p.compagne
      ctx.lineWidth = 0.6
      chemin(ctx, [[82, 12], [x, y]])
      ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.fillStyle = p.texte
    ctx.fillRect(x - 3.4, y - 7, 6.8, 4.6)
    ctx.fillStyle = p.compagne
    ctx.fillRect(x - 5.6, y - 6.2, 2, 3)
    ctx.fillRect(x + 3.6, y - 6.2, 2, 3)
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 1
    for (const dx of [-1, 0, 1]) {
      chemin(ctx, [[x + dx * 2.8, y - 2.4], [x + dx * 4.8, y + 0.4]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  },

  'accord-de-paris': ({ ctx, t, p }) => {
    const n = 40
    const f = doux(fenetre(t, 0.02, 0.55))
    const env = 1 - doux(fenetre(t, 0.9, 1))
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2
      const allume = i / n < f && env > 0
      ctx.globalAlpha = allume ? Math.max(0.25, env) : 0.25
      ctx.fillStyle = allume ? p.principale : p.compagne
      rond(ctx, 50 + Math.cos(a) * 36, 50 + Math.sin(a) * 36, allume ? 1.6 : 1)
      ctx.fill()
    }
    ctx.globalAlpha = 0.6
    ctx.setLineDash([2, 2])
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 0.7
    chemin(ctx, [[24, 42], [76, 42]])
    ctx.stroke()
    ctx.setLineDash([])
    const g = doux(fenetre(t, 0.3, 0.85))
    const pts: Point[] = []
    for (let x = 24; x <= 24 + 52 * g; x += 1) {
      const u = (x - 24) / 52
      pts.push([x, 66 - (22 * (1 - Math.exp(-u * 3.2))) / (1 - Math.exp(-3.2))])
    }
    if (pts.length > 1) {
      ctx.globalAlpha = env
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 1.8
      chemin(ctx, pts)
      ctx.stroke()
      const [lx, ly] = pts[pts.length - 1]
      ctx.fillStyle = p.texte
      rond(ctx, lx, ly, 1.6)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  },

  'ondes-gravitationnelles': ({ ctx, t, p }) => {
    const u = fenetre(t, 0, 0.7)
    for (let i = 0; i < 5; i++) {
      const v = (t * 2 + i / 5) % 1
      ctx.globalAlpha = (1 - v) * (0.2 + 0.55 * u)
      ctx.strokeStyle = p.compagne
      ctx.lineWidth = 0.8
      rond(ctx, 50, 44, 6 + v * 40)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (t < 0.7) {
      const r = 2 + 14 * Math.pow(1 - u, 0.7)
      const th = TAU * (2 * u + 5 * u * u * u)
      ctx.globalAlpha = doux(fenetre(t, 0, 0.08))
      for (const s of [0, Math.PI]) {
        const x = 50 + Math.cos(th + s) * r
        const y = 44 + Math.sin(th + s) * r * 0.55
        ctx.fillStyle = p.principale
        rond(ctx, x, y, 2.2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    } else {
      ctx.globalAlpha = 1 - doux(fenetre(t, 0.85, 1))
      ctx.fillStyle = p.principale
      rond(ctx, 50, 44, 3)
      ctx.fill()
      ctx.globalAlpha = 1
    }
    const pts: Point[] = []
    for (let x = 18; x <= 82; x += 0.5) {
      const w = (x - 18) / 64
      const ampl = w <= u ? 1.5 + 6 * Math.pow(w, 3) : 0
      pts.push([x, 80 + Math.sin(w * (2 + 10 * w * w) * TAU) * ampl])
    }
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.9 * (1 - doux(fenetre(t, 0.85, 1)))
    chemin(ctx, pts)
    ctx.stroke()
    ctx.globalAlpha = 1
  },

  'couche-ozone-guerison': ({ ctx, t, p }) => {
    const env = enveloppe(t)
    const ouvert = 1 - doux(fenetre(t, 0.1, 0.8))
    const trou = ((14 + 96 * ouvert) * Math.PI) / 180
    ctx.fillStyle = p.profonde
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1.2
    rond(ctx, 50, 50, 22)
    ctx.fill()
    ctx.stroke()
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 0.6
    for (const dy of [-11, 0, 11]) {
      const w = Math.sqrt(22 * 22 - dy * dy)
      chemin(ctx, [[50 - w, 50 + dy], [50 + w, 50 + dy]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    const n = 60
    ctx.lineCap = 'butt'
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU
      const ecart = Math.abs(((a - Math.PI / 2 + 3 * Math.PI) % TAU) - Math.PI)
      const plein = doux((ecart - trou / 2) / 0.25)
      ctx.globalAlpha = 0.06 + 0.94 * plein * env
      ctx.strokeStyle = plein > 0.5 ? p.principale : p.compagne
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(50, 50, 31, a, a + TAU / n - 0.02)
      ctx.stroke()
    }
    ctx.lineCap = 'round'
    ctx.globalAlpha = 1
    for (let i = 0; i < 5; i++) {
      const v = (t * 3 + i / 5) % 1
      const dx = (i - 2) * 4.5
      const y = 96 - v * 22
      ctx.globalAlpha = Math.sin(Math.PI * v) * ouvert * env
      ctx.strokeStyle = p.texte
      ctx.lineWidth = 1
      chemin(ctx, [[50 + dx, y], [50 + dx * 0.9, y - 4]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  },

  'image-trou-noir': ({ ctx, t, p }) => {
    const n = 90
    ctx.lineCap = 'butt'
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU
      const bas = 0.5 + 0.5 * Math.sin(a)
      const chaud = Math.pow(0.5 + 0.5 * Math.cos(a - t * TAU), 6)
      const force = 0.22 + 0.5 * bas + 0.4 * chaud
      ctx.strokeStyle = force > 0.8 ? p.texte : p.principale
      ctx.globalAlpha = Math.min(1, force)
      ctx.lineWidth = 5 + 2.5 * bas
      ctx.beginPath()
      ctx.arc(50, 50, 21, a, a + TAU / n + 0.01)
      ctx.stroke()
    }
    ctx.lineCap = 'round'
    ctx.globalAlpha = 1
    ctx.fillStyle = FOND
    rond(ctx, 50, 50, 16)
    ctx.fill()
    ctx.strokeStyle = p.principale
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 0.6
    rond(ctx, 50, 50, 28 + allerRetour(t) * 1.5)
    ctx.stroke()
    ctx.globalAlpha = 1
  },

  'afrique-sans-polio': ({ ctx, t, p, alea }) => {
    const f = doux(fenetre(t, 0.05, 0.75))
    const env = enveloppe(t)
    for (let i = 0; i < 34; i++) {
      const a = alea(i) * TAU
      const r = Math.sqrt(alea(i + 50)) * 25
      const x = 50 + Math.cos(a) * r
      const y = 50 + Math.sin(a) * r
      const parti = alea(i + 100) < f * env
      if (parti) {
        ctx.globalAlpha = 0.25
        ctx.strokeStyle = p.compagne
        ctx.lineWidth = 0.5
        rond(ctx, x, y, 1.2)
        ctx.stroke()
      } else {
        ctx.globalAlpha = 0.85
        ctx.fillStyle = p.compagne
        rond(ctx, x, y, 1.6 + 0.5 * Math.sin(TAU * (t * 3 + alea(i + 7))))
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
    const arc = f * env
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.arc(50, 50, 36, -Math.PI / 2, -Math.PI / 2 + arc * TAU)
    ctx.stroke()
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + (i / 24) * TAU
      if (i / 24 > arc) break
      ctx.lineWidth = 1
      chemin(ctx, [[50 + Math.cos(a) * 33, 50 + Math.sin(a) * 33], [50 + Math.cos(a) * 39, 50 + Math.sin(a) * 39]])
      ctx.stroke()
    }
  },

  'vaccin-paludisme': ({ ctx, t, p, alea }) => {
    const g = doux(fenetre(t, 0.05, 0.4)) * (1 - doux(fenetre(t, 0.92, 1)))
    const R = 20
    const sommets = Array.from({ length: 7 }, (_, i): Point => {
      const a = (i / 6) * TAU - Math.PI / 2
      return [50 + Math.cos(a) * R, 50 + Math.sin(a) * R]
    })
    const total = 6 * g
    const pts: Point[] = [sommets[0]]
    for (let i = 0; i < 6; i++) {
      const part = borne(total - i)
      if (part <= 0) break
      const [ax, ay] = sommets[i]
      const [bx, by] = sommets[i + 1]
      pts.push([ax + (bx - ax) * part, ay + (by - ay) * part])
    }
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.8
    chemin(ctx, pts)
    ctx.stroke()
    ctx.fillStyle = p.texte
    rond(ctx, 50, 50, 4.2)
    ctx.fill()
    const rmin = 8 + (R - 2) * g
    for (let i = 0; i < 8; i++) {
      const a = alea(i) * TAU + Math.sin(TAU * (t + alea(i + 9))) * 0.15
      const r = rmin + (44 - rmin) * (0.5 + 0.5 * Math.cos(TAU * (t * 2 + alea(i + 30))))
      ctx.save()
      ctx.translate(50 + Math.cos(a) * r, 50 + Math.sin(a) * r)
      ctx.rotate(a)
      ctx.fillStyle = p.compagne
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(0, 0, 2.6, 0.9, 0, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
    ctx.globalAlpha = 1
  },

  'traite-haute-mer': ({ ctx, t, p, alea }) => {
    for (let k = 0; k < 6; k++) {
      const y0 = 26 + k * 10
      const sens = k % 2 ? 1 : -1
      const pts: Point[] = []
      for (let x = 2; x <= 98; x += 1.5) pts.push([x, y0 + Math.sin((x / 24 + t * sens + k * 0.3) * TAU) * 2.4])
      ctx.strokeStyle = p.compagne
      ctx.globalAlpha = 0.22 + k * 0.06
      ctx.lineWidth = 0.8
      chemin(ctx, pts)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.setLineDash([2.4, 2])
    ctx.lineDashOffset = -t * 26.4
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.2
    rond(ctx, 50, 52, 22)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineDashOffset = 0
    for (let i = 0; i < 6; i++) {
      const sens = i % 2 ? 1 : -1
      const a = (t * sens * (1 + (i % 3)) + alea(i)) * TAU
      const r = 7 + alea(i + 10) * 11
      ctx.save()
      ctx.translate(50 + Math.cos(a) * r, 52 + Math.sin(a) * r * 0.8)
      ctx.rotate(a + (sens > 0 ? Math.PI / 2 : -Math.PI / 2))
      ctx.fillStyle = p.texte
      ctx.beginPath()
      ctx.ellipse(0, 0, 2.4, 1.1, 0, 0, TAU)
      ctx.fill()
      chemin(ctx, [[-2, 0], [-4, -1.3], [-4, 1.3]], true)
      ctx.fill()
      ctx.restore()
    }
  },

  'bibliotheque-des-voix': ({ ctx, t, p }) => {
    const n = 36
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2
      const amp = 0.5 + 0.5 * Math.sin(TAU * (t * 2 + i * 0.13)) * Math.sin(TAU * (t + (i / n) * 2))
      const l = 3 + amp * 14
      ctx.strokeStyle = i % 4 === 0 ? p.principale : p.compagne
      ctx.lineWidth = 1.3
      ctx.globalAlpha = 0.45 + amp * 0.55
      chemin(ctx, [
        [50 + Math.cos(a) * 24, 50 + Math.sin(a) * 24],
        [50 + Math.cos(a) * (24 + l), 50 + Math.sin(a) * (24 + l)],
      ])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    const ouvre = 0.75 + 0.25 * allerRetour(t)
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.4
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(50, 58)
      ctx.quadraticCurveTo(50 + s * 7 * ouvre, 53, 50 + s * 15 * ouvre, 56)
      ctx.lineTo(50 + s * 15 * ouvre, 43)
      ctx.quadraticCurveTo(50 + s * 7 * ouvre, 40, 50, 45)
      ctx.closePath()
      ctx.stroke()
    }
    ctx.globalAlpha = 0.65
    ctx.lineWidth = 0.6
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        chemin(ctx, [[50 + s * 3.5, 47.5 + k * 2.8], [50 + s * 12 * ouvre, 46.5 + k * 2.8]])
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
  },

  'ciment-capteur-carbone': ({ ctx, t, p, alea }) => {
    const rempli = doux(fenetre(t, 0.05, 0.85)) * (1 - doux(fenetre(t, 0.9, 1)))
    for (let r = 0; r < 3; r++) {
      for (let c = -1; c < 5; c++) {
        const x = 17 + c * 14 + (r % 2 ? 7 : 0)
        const y = 58 + r * 8
        ctx.globalAlpha = 0.12 + 0.6 * rempli * (0.6 + 0.4 * alea(r * 10 + c + 5))
        ctx.fillStyle = p.principale
        ctx.fillRect(x, y, 13, 7)
        ctx.globalAlpha = 0.8
        ctx.strokeStyle = p.compagne
        ctx.lineWidth = 0.7
        ctx.strokeRect(x, y, 13, 7)
      }
    }
    for (let i = 0; i < 8; i++) {
      const v = (t * 2 + alea(i)) % 1
      const x = 22 + alea(i + 10) * 56 + Math.sin(TAU * (v + alea(i + 20))) * 3
      const y = 10 + v * 47
      ctx.globalAlpha = doux(v / 0.15) * (1 - doux(fenetre(v, 0.82, 1)))
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(TAU * (v * 2 + alea(i + 30)))
      ctx.fillStyle = p.compagne
      rond(ctx, 0, 0, 1.4)
      ctx.fill()
      ctx.fillStyle = p.texte
      rond(ctx, -3, 0, 1.1)
      ctx.fill()
      rond(ctx, 3, 0, 1.1)
      ctx.fill()
      ctx.restore()
    }
    ctx.globalAlpha = 1
  },

  'recifs-reensemences': ({ ctx, t, p, alea }) => {
    const g = doux(fenetre(t, 0.02, 0.55)) * (1 - doux(fenetre(t, 0.9, 1)))
    const segments: { a: Point; b: Point; d: number }[] = []
    let k = 0
    const pousser = (x: number, y: number, angle: number, longueur: number, d: number) => {
      const bx = x + Math.cos(angle) * longueur
      const by = y + Math.sin(angle) * longueur
      segments.push({ a: [x, y], b: [bx, by], d })
      if (d >= 3) return
      const branches = alea(k++) > 0.45 ? 2 : 3
      for (let i = 0; i < branches; i++) {
        const ecart = (i - (branches - 1) / 2) * 0.55 + (alea(k++) - 0.5) * 0.3
        pousser(bx, by, angle + ecart, longueur * (0.68 + alea(k++) * 0.15), d + 1)
      }
    }
    pousser(36, 82, -Math.PI / 2 - 0.25, 15, 0)
    pousser(52, 82, -Math.PI / 2 + 0.05, 18, 0)
    pousser(67, 82, -Math.PI / 2 + 0.3, 13, 0)
    ctx.strokeStyle = p.texte
    ctx.globalAlpha = 0.7
    ctx.lineWidth = 1
    chemin(ctx, [[14, 82], [86, 82]])
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      const x = 20 + i * 8.5
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = p.compagne
      ctx.lineWidth = 1.4
      chemin(ctx, [[x, 82], [x, 79]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.strokeStyle = p.compagne
    for (const s of segments) {
      const local = borne(g * 4 - s.d)
      if (local <= 0) continue
      ctx.lineWidth = 3.2 - s.d * 0.65
      ctx.strokeStyle = s.d < 2 ? p.compagne : p.principale
      chemin(ctx, [s.a, [s.a[0] + (s.b[0] - s.a[0]) * local, s.a[1] + (s.b[1] - s.a[1]) * local]])
      ctx.stroke()
      if (s.d === 3 && local >= 1) {
        ctx.fillStyle = p.principale
        rond(ctx, s.b[0], s.b[1], 1.2 + 0.4 * Math.sin(TAU * (t * 2 + s.b[0] / 20)))
        ctx.fill()
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = ((t * (i + 1) + alea(i + 70)) % 1) * 110 - 5
      const y = 28 + i * 9 + Math.sin(TAU * (t * 2 + i * 0.3)) * 2
      ctx.fillStyle = p.texte
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(x, y, 2.6, 1.2, 0, 0, TAU)
      ctx.fill()
      chemin(ctx, [[x - 2, y], [x - 4.2, y - 1.4], [x - 4.2, y + 1.4]], true)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  },

  'antibiotique-cour-ecole': ({ ctx, t, p, alea }) => {
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1
    rond(ctx, 50, 50, 38)
    ctx.stroke()
    ctx.globalAlpha = 0.4
    rond(ctx, 50, 50, 35.5)
    ctx.stroke()
    ctx.globalAlpha = 1
    const R = 4 + 22 * doux(fenetre(t, 0.1, 0.7)) * enveloppe(t)
    ctx.fillStyle = p.principale
    ctx.globalAlpha = 0.12
    rond(ctx, 50, 50, R)
    ctx.fill()
    ctx.globalAlpha = 0.85
    ctx.strokeStyle = p.principale
    ctx.setLineDash([1.5, 2])
    rond(ctx, 50, 50, R)
    ctx.stroke()
    ctx.setLineDash([])
    for (let i = 0; i < 42; i++) {
      const a = alea(i) * TAU
      const r = 7 + Math.sqrt(alea(i + 50)) * 27
      const dedans = r < R
      ctx.globalAlpha = dedans ? 0.18 : 0.9
      ctx.fillStyle = p.compagne
      rond(ctx, 50 + Math.cos(a) * r, 50 + Math.sin(a) * r, dedans ? 0.8 : 1.3 + alea(i + 9) * 1.5)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = p.texte
    rond(ctx, 50, 50, 3.2)
    ctx.fill()
  },

  'traducteur-langues-signees': ({ ctx, t, p }) => {
    const trace: Point[] = []
    for (let k = 0; k < 70; k++) {
      const u = t - k * 0.0035
      trace.push([34 + Math.sin(TAU * u * 2) * 13, 50 + Math.sin(TAU * u * 3 + 0.6) * 17])
    }
    for (let k = 1; k < trace.length; k++) {
      const q = 1 - k / trace.length
      ctx.globalAlpha = q
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 0.4 + 2.2 * q
      chemin(ctx, [trace[k - 1], trace[k]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = p.texte
    rond(ctx, trace[0][0], trace[0][1], 1.8)
    ctx.fill()
    ctx.globalAlpha = 0.45
    ctx.setLineDash([1, 2.5])
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.7
    chemin(ctx, [[53, 30], [53, 70]])
    ctx.stroke()
    ctx.setLineDash([])
    const env = enveloppe(t)
    for (let l = 0; l < 4; l++) {
      const debut = 0.1 + l * 0.18
      const w = doux(fenetre(t, debut, debut + 0.14)) * (12 + ((l * 7) % 10))
      if (w < 0.3) continue
      ctx.globalAlpha = env
      ctx.strokeStyle = l === 3 ? p.principale : p.compagne
      ctx.lineWidth = 2
      chemin(ctx, [[59, 38 + l * 8], [59 + w, 38 + l * 8]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  },

  'village-lunaire': ({ ctx, t, p, alea }) => {
    for (let i = 0; i < 16; i++) {
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(TAU * (t * 2 + alea(i))))
      ctx.fillStyle = p.texte
      rond(ctx, 10 + alea(i + 20) * 80, 8 + alea(i + 40) * 42, 0.55)
      ctx.fill()
    }
    const env = enveloppe(t)
    const montee = doux(fenetre(t, 0, 0.9))
    const ex = 70
    const ey = 50 - 26 * montee
    ctx.globalAlpha = env
    ctx.fillStyle = p.compagne
    rond(ctx, ex, ey, 6)
    ctx.fill()
    ctx.fillStyle = FOND
    rond(ctx, ex + 2.4, ey - 1, 5.2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = p.profonde
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.2
    rond(ctx, 50, 128, 70)
    ctx.fill()
    ctx.stroke()
    ctx.globalAlpha = 0.5
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.6
    for (const [cx, cy, rx] of [
      [26, 72, 4],
      [70, 74, 3],
      [48, 80, 5],
    ]) {
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, rx * 0.4, 0, 0, TAU)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (const [dx, r, d] of [
      [35, 8, 0.12],
      [50, 11, 0.24],
      [65, 7, 0.36],
    ]) {
      const gy = surSol(dx)
      const g = doux(fenetre(t, d, d + 0.18)) * (1 - doux(fenetre(t, 0.9, 1)))
      if (g <= 0.01) continue
      ctx.fillStyle = p.profonde
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.arc(dx, gy + 0.5, r * g, Math.PI, 0)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      const clignote = 0.5 + 0.5 * Math.sin(TAU * (t * 3 + dx / 17))
      ctx.fillStyle = p.texte
      ctx.globalAlpha = g * (0.45 + 0.55 * clignote)
      rond(ctx, dx, gy - r * 0.45 * g, 0.9)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  },

  'vaccin-universel-grippe': ({ ctx, t, p }) => {
    const variante = Math.floor(t * 3)
    const f = t * 3 - variante
    const change = doux(fenetre(f, 0, 0.18))
    ctx.save()
    ctx.translate(50, 50)
    ctx.rotate((t * TAU) / 8)
    ctx.fillStyle = p.profonde
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1.2
    rond(ctx, 0, 0, 14)
    ctx.fill()
    ctx.stroke()
    for (let i = 0; i < 16; i++) {
      ctx.save()
      ctx.rotate((i / 16) * TAU)
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 1.8
      chemin(ctx, [[14, 0], [21, 0]])
      ctx.stroke()
      const forme = (variante + i) % 3
      ctx.globalAlpha = 0.35 + 0.65 * change
      ctx.fillStyle = p.compagne
      ctx.beginPath()
      if (forme === 0) ctx.arc(23.5, 0, 2.4, 0, TAU)
      else if (forme === 1) {
        ctx.moveTo(21.4, -2.6)
        ctx.lineTo(26, 0)
        ctx.lineTo(21.4, 2.6)
        ctx.closePath()
      } else ctx.rect(21.4, -2, 4, 4)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.restore()
    }
    ctx.restore()
    const angle = (t * TAU) / 8 + (2 / 16) * TAU
    const approche = doux(fenetre(f, 0.2, 0.55)) * (1 - doux(fenetre(f, 0.85, 1)))
    const d = 44 - 26 * approche
    ctx.save()
    ctx.translate(50, 50)
    ctx.rotate(angle)
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 2
    chemin(ctx, [[d + 15, 0], [d + 5, 0]])
    ctx.stroke()
    chemin(ctx, [[d + 5, 0], [d - 1, -5.5]])
    ctx.stroke()
    chemin(ctx, [[d + 5, 0], [d - 1, 5.5]])
    ctx.stroke()
    ctx.restore()
  },

  'bug-an-2038': ({ ctx, t, p }) => {
    const compteur = Math.floor(t * 2048)
    const bascule = doux(fenetre(t, 0.45, 0.58)) * (1 - doux(fenetre(t, 0.9, 1)))
    ctx.lineCap = 'butt'
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * TAU - Math.PI / 2
      const bit = i < 11 ? (compteur >> i) & 1 : i === 31 ? (t > 0.5 ? 1 : 0) : (0x2d4b5 >> (i - 11)) & 1
      ctx.strokeStyle = bit ? p.principale : p.compagne
      ctx.globalAlpha = bit ? 1 : 0.3
      ctx.lineWidth = 4.5
      ctx.beginPath()
      ctx.arc(50, 50, 26, a + 0.03, a + TAU / 32 - 0.03)
      ctx.stroke()
    }
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU - Math.PI / 2
      const ouvert = borne(bascule * 64 - i)
      if (ouvert <= 0) break
      ctx.strokeStyle = (i * 7) % 5 < 2 ? p.texte : p.compagne
      ctx.globalAlpha = 0.85 * ouvert
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.arc(50, 50, 36, a + 0.02, a + TAU / 64 - 0.02)
      ctx.stroke()
    }
    ctx.lineCap = 'round'
    ctx.globalAlpha = 1
    const aiguille = t * TAU * 8
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 1.2
    chemin(ctx, [[50, 50], [50 + Math.cos(aiguille) * 13, 50 + Math.sin(aiguille) * 13]])
    ctx.stroke()
    ctx.fillStyle = p.principale
    rond(ctx, 50, 50, 2.2)
    ctx.fill()
  },

  'dessalement-solaire-village': ({ ctx, t, p, alea }) => {
    ctx.fillStyle = p.principale
    rond(ctx, 50, 18, 5.5)
    ctx.fill()
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.7
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + (t * TAU) / 8
      chemin(ctx, [[50 + Math.cos(a) * 8.5, 18 + Math.sin(a) * 8.5], [50 + Math.cos(a) * 11.5, 18 + Math.sin(a) * 11.5]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    const toit = (x: number) => 40 + (20 * Math.abs(x - 50)) / 28
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 1.2
    chemin(ctx, [[22, 60], [50, 40], [78, 60]])
    ctx.stroke()
    for (let k = 0; k < 3; k++) {
      const pts: Point[] = []
      for (let x = 4; x <= 96; x += 1.5) pts.push([x, 72 + k * 6 + Math.sin((x / 18 + t * (k % 2 ? 1 : -1)) * TAU) * 1.4])
      ctx.strokeStyle = p.compagne
      ctx.globalAlpha = 0.5 - k * 0.1
      ctx.lineWidth = 0.9
      chemin(ctx, pts)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (let i = 0; i < 10; i++) {
      const v = (t * 2 + alea(i)) % 1
      const x0 = 30 + alea(i + 10) * 40
      const bord = x0 < 50 ? 23 : 77
      let x: number
      let y: number
      if (v < 0.55) {
        const s = v / 0.55
        x = x0
        y = 71 - s * (71 - toit(x0) - 2)
        ctx.globalAlpha = 0.7 * Math.sin(Math.PI * Math.min(1, s * 1.2))
        ctx.fillStyle = p.compagne
        rond(ctx, x, y, 0.9)
      } else {
        const s = doux((v - 0.55) / 0.45)
        x = x0 + (bord - x0) * s
        y = toit(x) + 2
        ctx.globalAlpha = 1 - fenetre(v, 0.92, 1)
        ctx.fillStyle = p.principale
        rond(ctx, x, y, 1.4)
      }
      ctx.fill()
    }
    ctx.globalAlpha = 1
    const niveau = 1 + 5 * doux(fenetre(t, 0.05, 0.9)) * (1 - doux(fenetre(t, 0.9, 1)))
    for (const x of [16, 77]) {
      ctx.strokeStyle = p.texte
      ctx.lineWidth = 0.9
      ctx.strokeRect(x, 61, 7, 7)
      ctx.fillStyle = p.principale
      ctx.fillRect(x + 0.5, 68 - niveau, 6, niveau - 0.5)
    }
  },

  'exosquelette-souple': ({ ctx, t, p }) => {
    ctx.strokeStyle = p.compagne
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 0.8
    chemin(ctx, [[14, 72], [86, 72]])
    ctx.stroke()
    for (let i = 0; i < 9; i++) {
      const x = 14 + ((((i * 9 - t * 36) % 72) + 72) % 72)
      chemin(ctx, [[x, 72], [x - 2, 75]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    const hanche: Point = [50, 31 - Math.abs(Math.sin(TAU * t)) * 1.5]
    for (const k of [1, 0]) {
      const ph = TAU * (t + k * 0.5)
      const cuisse = 0.42 * Math.sin(ph)
      const plie = 0.12 + 0.6 * Math.max(0, Math.sin(ph + 1.3))
      const genou: Point = [hanche[0] + Math.sin(cuisse) * 20, hanche[1] + Math.cos(cuisse) * 20]
      const pied: Point = [genou[0] + Math.sin(cuisse - plie) * 20, genou[1] + Math.cos(cuisse - plie) * 20]
      const devant = k === 0
      const effort = Math.max(0, Math.sin(ph - 0.4))
      ctx.globalAlpha = (devant ? 0.3 : 0.12) + (devant ? 0.5 : 0.25) * effort
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(hanche[0] - 1, hanche[1] + 3)
      ctx.quadraticCurveTo(genou[0] - 2, genou[1], (genou[0] + pied[0]) / 2, (genou[1] + pied[1]) / 2)
      ctx.stroke()
      ctx.globalAlpha = devant ? 1 : 0.45
      ctx.strokeStyle = p.texte
      ctx.lineWidth = 2
      chemin(ctx, [hanche, genou, pied, [pied[0] + 4, pied[1]]])
      ctx.stroke()
      ctx.fillStyle = p.principale
      rond(ctx, genou[0], genou[1], 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = p.texte
    rond(ctx, hanche[0], hanche[1], 2.6)
    ctx.fill()
  },

  'lineaire-a-dechiffre': ({ ctx, t, p, alea }) => {
    ctx.fillStyle = p.profonde
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(17, 25, 66, 50, 4)
    ctx.fill()
    ctx.stroke()
    const lu = doux(fenetre(t, 0.06, 0.82)) * 18 * (1 - doux(fenetre(t, 0.9, 1)))
    for (let g = 0; g < 18; g++) {
      const col = g % 6
      const lig = Math.floor(g / 6)
      const x = 23 + col * 9.4
      const y = 31 + lig * 14
      const dechiffre = g < lu
      ctx.strokeStyle = dechiffre ? p.principale : p.compagne
      ctx.globalAlpha = dechiffre ? 1 : 0.6
      ctx.lineWidth = 1
      for (let s = 0; s < 3; s++) {
        const pts = [0, 1].map((e): Point => [x + Math.floor(alea(g * 12 + s * 4 + e * 2) * 3) * 2.6, y + Math.floor(alea(g * 12 + s * 4 + e * 2 + 1) * 3) * 3])
        chemin(ctx, pts)
        ctx.stroke()
      }
      if (dechiffre) {
        ctx.globalAlpha = borne(lu - g)
        ctx.strokeStyle = p.texte
        ctx.lineWidth = 0.8
        chemin(ctx, [[x - 0.5, y + 9.5], [x + 5.8, y + 9.5]])
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    if (lu > 0 && lu < 18) {
      const g = Math.floor(lu)
      const x = 23 + (g % 6) * 9.4
      const y = 31 + Math.floor(g / 6) * 14
      ctx.strokeStyle = p.principale
      ctx.lineWidth = 0.8
      ctx.strokeRect(x - 2, y - 2.5, 9.2, 11)
    }
  },

  'biosignature-exoplanete': ({ ctx, t, p, alea }) => {
    ctx.fillStyle = p.principale
    rond(ctx, 50, 36, 13)
    ctx.fill()
    ctx.globalAlpha = 0.35
    ctx.setLineDash([1.5, 2.5])
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.ellipse(50, 37, 30, 4, 0, 0, TAU)
    ctx.stroke()
    ctx.setLineDash([])
    const px = 20 + 60 * t
    ctx.globalAlpha = Math.sin(Math.PI * t)
    ctx.fillStyle = FOND
    rond(ctx, px, 38, 3.6)
    ctx.fill()
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 0.8
    ctx.stroke()
    ctx.globalAlpha = 1
    const transit = borne(1 - Math.abs(px - 50) / 13)
    const pts: Point[] = []
    for (let x = 16; x <= 84; x += 1) {
      const bruit = (alea(Math.floor(x)) - 0.5) * 1.2
      const creux = Math.exp(-Math.pow((x - 62) / 2.2, 2)) * (2 + 9 * transit)
      pts.push([x, 68 + bruit + creux])
    }
    ctx.strokeStyle = p.compagne
    ctx.lineWidth = 1
    chemin(ctx, pts)
    ctx.stroke()
    ctx.fillStyle = p.texte
    rond(ctx, 62, 70 + 9 * transit, 1.4)
    ctx.fill()
  },

  'derniere-centrale-charbon': ({ ctx, t, p, alea }) => {
    const e = doux(fenetre(t, 0.1, 0.7)) * (1 - doux(fenetre(t, 0.9, 1)))
    ctx.strokeStyle = p.compagne
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 0.8
    chemin(ctx, [[10, 74], [90, 74]])
    ctx.stroke()
    ctx.globalAlpha = 1 - 0.55 * e
    if (e > 0.5) ctx.setLineDash([2, 2])
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(22, 74)
    ctx.quadraticCurveTo(29, 56, 26, 40)
    ctx.lineTo(40, 40)
    ctx.quadraticCurveTo(37, 56, 44, 74)
    ctx.stroke()
    ctx.setLineDash([])
    for (let i = 0; i < 10; i++) {
      const v = (t * 2 + alea(i)) % 1
      ctx.globalAlpha = Math.sin(Math.PI * v) * 0.4 * (1 - e)
      ctx.fillStyle = '#a3acc5'
      rond(ctx, 33 + v * 14 + Math.sin(TAU * (v + alea(i + 5))) * 2, 38 - v * 28, 1.6 + v * 4)
      ctx.fill()
    }
    ctx.globalAlpha = 0.3 + 0.7 * e
    ctx.strokeStyle = p.texte
    ctx.lineWidth = 1.2
    chemin(ctx, [[68, 74], [68, 42]])
    ctx.stroke()
    ctx.strokeStyle = p.principale
    ctx.lineWidth = 1.6
    for (let i = 0; i < 3; i++) {
      const a = TAU * (t * 2 + i / 3)
      chemin(ctx, [[68, 42], [68 + Math.cos(a) * 14, 42 + Math.sin(a) * 14]])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = p.principale
    rond(ctx, 68, 42, 1.8)
    ctx.fill()
  },
}

function dessinParDefaut({ ctx, t, p }: Pinceau) {
  ctx.strokeStyle = p.principale
  ctx.lineWidth = 1.4
  rond(ctx, 50, 50, 14 + 4 * allerRetour(t))
  ctx.stroke()
}

export interface OptionsDessin {
  id: string
  t: number
  palette: Palette
  souvenir: boolean
  nettete: number | null
  taille: number
  cadre?: boolean
}

export function dessinerEmbleme(ctx: CanvasRenderingContext2D, o: OptionsDessin) {
  const { id, t, palette: p, souvenir, taille } = o
  const alea = generateur(id)
  ctx.save()
  ctx.scale(taille / 100, taille / 100)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (o.cadre !== false) {
    ctx.fillStyle = avecAlpha(p.profonde, 0.55)
    rond(ctx, 50, 50, 46.5)
    ctx.fill()
    ctx.strokeStyle = p.compagne
    ctx.globalAlpha = 0.6
    ctx.lineWidth = 0.7
    if (souvenir) {
      ctx.setLineDash([2.2, 2.6])
      ctx.lineDashOffset = -t * 43.2
    }
    rond(ctx, 50, 50, 46.5)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineDashOffset = 0
    ctx.globalAlpha = 1
  }
  ctx.save()
  rond(ctx, 50, 50, 46)
  ctx.clip()
  ;(DESSINS[id] ?? dessinParDefaut)({ ctx, t: ((t % 1) + 1) % 1, p, alea })
  ctx.restore()
  ctx.restore()
}

export const IDS_DESSINES = Object.keys(DESSINS)

export const INSTANTS: Record<string, number> = {
  'microcredit-grameen': 0.8,
  'foldit-joueurs-proteine': 0.5,
  'boson-de-higgs': 0.56,
  'crispr-cas9': 0.5,
  'cartographie-haiyan': 0.78,
  'philae-comete': 0.7,
  'accord-de-paris': 0.8,
  'ondes-gravitationnelles': 0.6,
  'couche-ozone-guerison': 0.78,
  'image-trou-noir': 0.3,
  'afrique-sans-polio': 0.8,
  'vaccin-paludisme': 0.5,
  'traite-haute-mer': 0.3,
  'bibliotheque-des-voix': 0.3,
  'ciment-capteur-carbone': 0.7,
  'recifs-reensemences': 0.78,
  'antibiotique-cour-ecole': 0.66,
  'traducteur-langues-signees': 0.82,
  'village-lunaire': 0.62,
  'vaccin-universel-grippe': 0.5,
  'bug-an-2038': 0.72,
  'dessalement-solaire-village': 0.6,
  'exosquelette-souple': 0.3,
  'lineaire-a-dechiffre': 0.6,
  'biosignature-exoplanete': 0.5,
  'derniere-centrale-charbon': 0.78,
}
