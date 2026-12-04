/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import type { SalleId } from '@/data/types'

export interface Palette {
  principale: string
  compagne: string
  profonde: string
  lueur: string
  texte: string
  teinte: number
}

function versLineaire(x: number): number {
  return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055
}

function oklchVersRgb(l: number, c: number, h: number): [number, number, number] {
  const rad = (h * Math.PI) / 180
  const a = c * Math.cos(rad)
  const b = c * Math.sin(rad)
  const l1 = Math.pow(l + 0.3963377774 * a + 0.2158037573 * b, 3)
  const m1 = Math.pow(l - 0.1055613458 * a - 0.0638541728 * b, 3)
  const s1 = Math.pow(l - 0.0894841775 * a - 1.291485548 * b, 3)
  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1,
  ]
}

function dansGamut([r, g, b]: [number, number, number]): boolean {
  return [r, g, b].every((v) => v >= -0.0005 && v <= 1.0005)
}

export function oklch(l: number, c: number, h: number, alpha = 1): string {
  let chroma = c
  let rgb = oklchVersRgb(l, chroma, h)
  while (!dansGamut(rgb) && chroma > 0) {
    chroma = Math.max(0, chroma - 0.005)
    rgb = oklchVersRgb(l, chroma, h)
  }
  const [r, g, b] = rgb.map((v) => Math.round(Math.min(1, Math.max(0, versLineaire(v))) * 255))
  if (alpha >= 1) return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

export const FOND = '#0b1020'

export const TEINTES_SALLES: Record<SalleId, number> = {
  ciel: 280,
  corps: 195,
  planete: 150,
  savoirs: 325,
  solidarite: 22,
}

function teinteCompagne(teinte: number): number {
  const vers = (((teinte + 32) % 360) + 360) % 360
  return vers >= 35 && vers <= 125 ? teinte - 32 : teinte + 32
}

export function paletteTeinte(teinte: number): Palette {
  let lTexte = 0.8
  let texte = oklch(lTexte, 0.1, teinte)
  while (contraste(texte, FOND) < 7 && lTexte < 0.95) {
    lTexte += 0.02
    texte = oklch(lTexte, 0.1, teinte)
  }
  return {
    principale: oklch(0.79, 0.13, teinte),
    compagne: oklch(0.63, 0.12, teinteCompagne(teinte)),
    profonde: oklch(0.3, 0.07, teinte + 8),
    lueur: oklch(0.91, 0.05, teinte, 0.3),
    texte,
    teinte,
  }
}

export const PALETTES_SALLES: Record<SalleId, Palette> = Object.fromEntries(
  (Object.keys(TEINTES_SALLES) as SalleId[]).map((s) => [s, paletteTeinte(TEINTES_SALLES[s])]),
) as Record<SalleId, Palette>

const cache = new Map<string, Palette>()

export function paletteOeuvre(id: string, salle: SalleId, rang: number, total: number): Palette {
  const cle = `${id}:${rang}:${total}`
  const deja = cache.get(cle)
  if (deja) return deja
  const ecart = total > 1 ? (rang / (total - 1) - 0.5) * 24 : 0
  const p = paletteTeinte(TEINTES_SALLES[salle] + ecart)
  cache.set(cle, p)
  return p
}
