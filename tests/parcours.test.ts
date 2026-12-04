/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { describe, expect, it } from 'vitest'
import { OEUVRES } from '../src/data/oeuvres'
import { SALLES_PAR_ID } from '../src/data/salles'
import { estSouvenir, ICONES } from '../src/data/types'
import { appliquerGardeFous, nettoyerTexteIA, type SortieBrute } from '../src/lib/parcours/garde-fous'
import { composerSansIA } from '../src/lib/parcours/sans-ia'
import { BESOINS, DUREES, type DemandeVisite } from '../src/lib/parcours/types'

const parId = new Map(OEUVRES.map((o) => [o.id, o]))

function demande(p: Partial<DemandeVisite> = {}): DemandeVisite {
  return { duree: 45, interets: [], besoins: [], precision: '', ...p }
}

function estDansLOrdre(ids: string[]): boolean {
  for (let i = 1; i < ids.length; i++) {
    const a = parId.get(ids[i - 1])!
    const b = parId.get(ids[i])!
    const ordreA = SALLES_PAR_ID[a.salle].ordre
    const ordreB = SALLES_PAR_ID[b.salle].ordre
    if (ordreA > ordreB || (ordreA === ordreB && a.annee > b.annee)) return false
  }
  return true
}

describe('catalogue', () => {
  it('has unique ids, valid years, rooms and icons', () => {
    expect(new Set(OEUVRES.map((o) => o.id)).size).toBe(OEUVRES.length)
    for (const o of OEUVRES) {
      expect(o.annee, o.id).toBeGreaterThanOrEqual(2006)
      expect(o.annee, o.id).toBeLessThanOrEqual(2046)
      expect(SALLES_PAR_ID[o.salle], o.id).toBeDefined()
      expect(ICONES, o.id).toContain(o.icone)
      expect(o.dureeMin, o.id).toBeGreaterThanOrEqual(3)
      expect(o.dureeMin, o.id).toBeLessThanOrEqual(10)
      if (estSouvenir(o)) {
        expect(o.sources, o.id).toEqual([])
        expect(o.nettete, o.id).not.toBeNull()
      } else {
        expect(o.sources.length, o.id).toBeGreaterThan(0)
        expect(o.nettete, o.id).toBeNull()
      }
    }
  })

  it('mixes archives and memories of the future', () => {
    expect(OEUVRES.some(estSouvenir)).toBe(true)
    expect(OEUVRES.some((o) => !estSouvenir(o))).toBe(true)
  })
})

describe('composerSansIA (degraded mode)', () => {
  it('never exceeds the visitor time, for every duration and need', () => {
    for (const duree of DUREES) {
      for (const besoin of [...BESOINS, null]) {
        const d = demande({ duree, besoins: besoin ? [besoin] : [] })
        const r = composerSansIA(d, OEUVRES, 'choix-visiteur')
        expect(r.dureeTotale).toBeLessThanOrEqual(duree)
        expect(r.etapes.length).toBeGreaterThan(0)
        expect(r.etapes.length).toBeLessThanOrEqual(8)
        expect(r.appelsIA).toBe(0)
        expect(r.mode).toBe('sans-ia')
      }
    }
  })

  it('follows the walking order and favours the chosen rooms', () => {
    const r = composerSansIA(demande({ duree: 45, interets: ['ciel'] }), OEUVRES, 'choix-visiteur')
    const ids = r.etapes.map((e) => e.oeuvreId)
    expect(estDansLOrdre(ids)).toBe(true)
    const dansLeCiel = ids.filter((id) => parId.get(id)!.salle === 'ciel').length
    expect(dansLeCiel).toBeGreaterThanOrEqual(Math.ceil(ids.length / 2))
  })

  it('includes both an archive and a memory of the future when it has room', () => {
    const r = composerSansIA(demande({ duree: 90 }), OEUVRES, 'choix-visiteur')
    const oeuvres = r.etapes.map((e) => parId.get(e.oeuvreId)!)
    expect(oeuvres.some(estSouvenir)).toBe(true)
    expect(oeuvres.some((o) => !estSouvenir(o))).toBe(true)
  })

  it('says when the free text was not read', () => {
    const r = composerSansIA(demande({ precision: 'on adore les fusées' }), OEUVRES, 'cle-absente')
    expect(r.incertitudes.join(' ')).toMatch(/précision écrite n'a pas été lue/)
    expect(r.raisonSansIA).toBe('cle-absente')
  })
})

describe('appliquerGardeFous (checks on AI answers)', () => {
  const ids = OEUVRES.map((o) => o.id)

  function sortie(p: Partial<SortieBrute> = {}): SortieBrute {
    return {
      titre: 'Une visite',
      etapes: [],
      conseil: null,
      confiance: 'elevee',
      incertitudes: [],
      horsCollection: [],
      horsSujet: false,
      ...p,
    }
  }

  it('removes invented exhibits and duplicates, and lowers confidence', () => {
    const r = appliquerGardeFous(
      sortie({
        etapes: [
          { oeuvreId: ids[0], pourquoi: 'a' },
          { oeuvreId: 'machine-a-voyager-dans-le-temps', pourquoi: 'b' },
          { oeuvreId: ids[0], pourquoi: 'c' },
        ],
      }),
      demande({ duree: 90 }),
      OEUVRES,
    )
    expect(r.etapes.map((e) => e.oeuvreId)).toEqual([ids[0]])
    expect(r.confiance).toBe('faible')
    expect(r.incertitudes.join(' ')).toMatch(/n'existe pas dans la collection/)
  })

  it('trims tours that are too long and says so', () => {
    const r = appliquerGardeFous(
      sortie({ etapes: ids.slice(0, 8).map((id) => ({ oeuvreId: id, pourquoi: 'x' })) }),
      demande({ duree: 20 }),
      OEUVRES,
    )
    expect(r.dureeTotale).toBeLessThanOrEqual(22)
    expect(r.incertitudes.join(' ')).toMatch(/étapes retirées pour tenir dans vos 20 minutes/)
  })

  it('takes durations from the catalog and sorts stops in walking order', () => {
    const melange = [...ids].reverse().slice(0, 5)
    const r = appliquerGardeFous(
      sortie({ etapes: melange.map((id) => ({ oeuvreId: id, pourquoi: 'x' })) }),
      demande({ duree: 90 }),
      OEUVRES,
    )
    for (const e of r.etapes) expect(e.minutes).toBe(parId.get(e.oeuvreId)!.dureeMin)
    expect(estDansLOrdre(r.etapes.map((e) => e.oeuvreId))).toBe(true)
  })

  it('fills an empty answer with the rule-based selection', () => {
    const r = appliquerGardeFous(sortie(), demande({ duree: 45 }), OEUVRES)
    expect(r.etapes.length).toBeGreaterThan(0)
    expect(r.confiance).toBe('faible')
  })

  it('flags stops without audio description for visually impaired visitors', () => {
    const sansAudio = OEUVRES.find((o) => !o.audioDescription)
    if (!sansAudio) return
    const r = appliquerGardeFous(
      sortie({ etapes: [{ oeuvreId: sansAudio.id, pourquoi: 'x' }] }),
      demande({ duree: 45, besoins: ['malvoyance'] }),
      OEUVRES,
    )
    expect(r.incertitudes.join(' ')).toMatch(/audio-description/)
  })

  it('caps text lengths coming from the model', () => {
    const r = appliquerGardeFous(
      sortie({
        titre: 'T'.repeat(300),
        etapes: [{ oeuvreId: ids[0], pourquoi: 'P'.repeat(1000) }],
        incertitudes: Array.from({ length: 10 }, () => 'I'.repeat(500)),
        horsCollection: Array.from({ length: 10 }, () => 'H'),
      }),
      demande({ duree: 90 }),
      OEUVRES,
    )
    expect(r.titre.length).toBeLessThanOrEqual(80)
    expect(r.etapes[0].pourquoi.length).toBeLessThanOrEqual(240)
    expect(r.incertitudes.length).toBeLessThanOrEqual(5)
    expect(r.horsCollection.length).toBeLessThanOrEqual(3)
  })
})

describe('nettoyerTexteIA (typographie)', () => {
  it('remplace les signes interdits par des signes simples', () => {
    const brut = '\u00AB Le ciel \u00BB \u2014 une salle \u2019ouverte\u2026 de 2006\u20132046 \u201Cvrai\u201D'
    expect(nettoyerTexteIA(brut)).toBe(`"Le ciel", une salle 'ouverte. de 2006-2046 "vrai"`)
  })
})
