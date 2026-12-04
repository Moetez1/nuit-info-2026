/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
export class CacheLRU<V> {
  readonly #max: number
  readonly #ttlMs: number
  readonly #entrees = new Map<string, { valeur: V; expire: number }>()

  constructor(max: number, ttlMs: number) {
    this.#max = max
    this.#ttlMs = ttlMs
  }

  get(cle: string, maintenant: number): V | undefined {
    const e = this.#entrees.get(cle)
    if (!e) return undefined
    if (e.expire <= maintenant) {
      this.#entrees.delete(cle)
      return undefined
    }
    this.#entrees.delete(cle)
    this.#entrees.set(cle, e)
    return e.valeur
  }

  set(cle: string, valeur: V, maintenant: number): void {
    this.#entrees.delete(cle)
    this.#entrees.set(cle, { valeur, expire: maintenant + this.#ttlMs })
    while (this.#entrees.size > this.#max) {
      const plusAncienne = this.#entrees.keys().next().value
      if (plusAncienne === undefined) break
      this.#entrees.delete(plusAncienne)
    }
  }

  get taille(): number {
    return this.#entrees.size
  }
}

export class LimiteurDebit {
  readonly #max: number
  readonly #fenetreMs: number
  readonly #appels = new Map<string, number[]>()

  constructor(max: number, fenetreMs: number) {
    this.#max = max
    this.#fenetreMs = fenetreMs
  }

  autoriser(cle: string, maintenant: number): boolean {
    const recents = (this.#appels.get(cle) ?? []).filter((t) => t > maintenant - this.#fenetreMs)
    if (recents.length >= this.#max) {
      this.#appels.set(cle, recents)
      return false
    }
    recents.push(maintenant)
    this.#appels.set(cle, recents)
    if (this.#appels.size > 5000) {
      for (const [k, v] of this.#appels) {
        if (v.every((t) => t <= maintenant - this.#fenetreMs)) this.#appels.delete(k)
      }
    }
    return true
  }
}

export class Disjoncteur {
  readonly #seuil: number
  readonly #pauseMs: number
  #echecs = 0
  #ouvertJusqua = 0

  constructor(seuil: number, pauseMs: number) {
    this.#seuil = seuil
    this.#pauseMs = pauseMs
  }

  ouvert(maintenant: number): boolean {
    return maintenant < this.#ouvertJusqua
  }

  succes(): void {
    this.#echecs = 0
    this.#ouvertJusqua = 0
  }

  echec(maintenant: number): void {
    this.#echecs++
    if (this.#echecs >= this.#seuil) {
      this.#ouvertJusqua = maintenant + this.#pauseMs
      this.#echecs = 0
    }
  }
}

export class BudgetJournalier {
  readonly #max: number
  #jour = ''
  #utilises = 0

  constructor(max: number) {
    this.#max = max
  }

  consommer(maintenant: number): boolean {
    const jour = new Date(maintenant).toISOString().slice(0, 10)
    if (jour !== this.#jour) {
      this.#jour = jour
      this.#utilises = 0
    }
    if (this.#utilises >= this.#max) return false
    this.#utilises++
    return true
  }
}
