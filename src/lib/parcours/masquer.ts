// Masks personal data in the visitor's free text before anything is sent to the AI.
// Runs in the browser (live preview of what will be sent) and again on the server.

interface Regle {
  nom: string
  motif: RegExp
  remplacement: string
}

const REGLES: Regle[] = [
  {
    nom: 'adresse e-mail',
    motif: /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,
    remplacement: '[e-mail masqué]',
  },
  {
    nom: 'lien',
    motif: /\b(?:https?:\/\/|www\.)\S+/giu,
    remplacement: '[lien masqué]',
  },
  {
    nom: 'numéro de téléphone',
    // +33 6 12 34 56 78, 06.12.34.56.78, +216 20 123 456, 0612345678...
    motif: /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{1,4}\)?[\s.-]?){2,5}\d{2,4}/g,
    remplacement: '[téléphone masqué]',
  },
]

/** Long digit runs left over (card, ID or account numbers). */
const LONGS_NUMEROS = /\d[\d\s-]{7,}\d/g

export interface TexteMasque {
  texte: string
  /** Kinds of data that were masked (deduplicated, French labels). */
  masques: string[]
}

function compterChiffres(s: string): number {
  return (s.match(/\d/g) ?? []).length
}

export function masquerDonneesPerso(brut: string): TexteMasque {
  const masques = new Set<string>()
  let texte = brut

  for (const regle of REGLES) {
    texte = texte.replace(regle.motif, (trouve) => {
      // Phone rule: only mask sequences that really look like phone numbers (8+ digits),
      // so "20 minutes" or "1 h 30" stay untouched.
      if (regle.nom === 'numéro de téléphone' && compterChiffres(trouve) < 8) return trouve
      masques.add(regle.nom)
      return regle.remplacement
    })
  }

  texte = texte.replace(LONGS_NUMEROS, (trouve) => {
    if (compterChiffres(trouve) < 8) return trouve
    masques.add('long numéro')
    return '[numéro masqué]'
  })

  return { texte, masques: [...masques] }
}

/**
 * Prepares free text to be placed between <demande_visiteur> tags:
 * trims it, caps its length and removes angle brackets so it cannot close the tag.
 */
export function nettoyerPrecision(brut: string, max: number): string {
  return brut
    .replace(/[<>]/g, ' ')
    // eslint-disable-next-line no-control-regex -- removing control characters is the point
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}
