/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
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
    motif: /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{1,4}\)?[\s.-]?){2,5}\d{2,4}/g,
    remplacement: '[téléphone masqué]',
  },
]

const LONGS_NUMEROS = /\d[\d\s-]{7,}\d/g

export interface TexteMasque {
  texte: string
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

export function nettoyerPrecision(brut: string, max: number): string {
  return brut
    .replace(/[<>]/g, ' ')
    .split('')
    .filter((c) => {
      const n = c.charCodeAt(0)
      return n === 9 || n === 10 || n === 13 || (n >= 32 && n !== 127)
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}
