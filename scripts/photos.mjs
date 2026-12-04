/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

const [, , listeChemin] = process.argv
const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const sortie = path.join(racine, 'public', 'oeuvres')
const AGENT = 'musee-reussites-hackathon/1.0 (projet etudiant)'

function texte(html) {
  return String(html ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

async function infos(fichier) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(fichier)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1920`
  let json = null
  for (let essai = 0; essai < 5 && !json; essai++) {
    const r = await fetch(url, { headers: { 'user-agent': AGENT } })
    const t = await r.text()
    if (t.startsWith('{')) json = JSON.parse(t)
    else await new Promise((res) => setTimeout(res, 15000))
  }
  if (!json) throw new Error(`limite de requetes: ${fichier}`)
  const page = Object.values(json.query.pages)[0]
  const ii = page.imageinfo?.[0]
  if (!ii) throw new Error(`introuvable: ${fichier}`)
  const meta = ii.extmetadata ?? {}
  return {
    url: ii.thumburl || ii.url,
    licence: texte(meta.LicenseShortName?.value),
    auteur: texte(meta.Artist?.value).slice(0, 120),
    page: ii.descriptionurl,
  }
}

const liste = JSON.parse(await readFile(listeChemin, 'utf8'))
await mkdir(sortie, { recursive: true })
const dossier = await mkdtemp(path.join(tmpdir(), 'photos-musee-'))
const fichierCredits = path.join(racine, 'src', 'data', 'photos.ts')
let credits = {}
try {
  const actuel = await readFile(fichierCredits, 'utf8')
  credits = JSON.parse(actuel.slice(actuel.indexOf('= ') + 2).trim())
} catch {
  credits = {}
}
for (const e of liste) {
  try {
    const i = await infos(e.fichier)
    const ok = /^(public domain|pd|cc0|cc by)/i.test(i.licence) && !/nc|nd/i.test(i.licence.replace(/cc by-sa|cc by/i, ''))
    if (!ok) {
      console.log('licence refusee', e.id, i.licence)
      continue
    }
    const r = await fetch(i.url, { headers: { 'user-agent': AGENT } })
    if (!r.ok) throw new Error(`telechargement ${r.status}`)
    const brut = path.join(dossier, `${e.id}.bin`)
    await writeFile(brut, Buffer.from(await r.arrayBuffer()))
    const image = sharp(brut).rotate()
    await image.clone().resize({ width: 1600, height: 1000, fit: 'cover', withoutEnlargement: true }).webp({ quality: 68 }).toFile(path.join(sortie, `${e.id}-1600.webp`))
    await image.clone().resize({ width: 640, height: 400, fit: 'cover' }).webp({ quality: 62 }).toFile(path.join(sortie, `${e.id}-640.webp`))
    credits[e.id] = { licence: i.licence, auteur: i.auteur || 'Wikimedia Commons', page: i.page }
    console.log('ok', e.id, i.licence)
    await new Promise((res) => setTimeout(res, 1500))
  } catch (err) {
    console.log('echec', e.id, err.message)
  }
}
const ts = `/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
export interface CreditPhoto {
  licence: string
  auteur: string
  page: string
}

export const PHOTOS: Record<string, CreditPhoto> = ${JSON.stringify(credits, null, 2)}
`
await writeFile(fichierCredits, ts, 'utf8')
console.log('credits ecrits', Object.keys(credits).length)
