/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
export function nomModele(id: string | null | undefined): string {
  if (!id) return 'IA'
  const propre = id.replace(/^models\//, '')
  if (!propre.startsWith('gemini-')) return propre
  return propre
    .split('-')
    .map((p) => (p === 'lite' ? 'Lite' : p === 'flash' ? 'Flash' : p === 'pro' ? 'Pro' : p === 'gemini' ? 'Gemini' : p))
    .join(' ')
    .replace(' Lite', '-Lite')
}

const nombre = new Intl.NumberFormat('fr-FR')
export function formaterNombre(n: number): string {
  return nombre.format(n)
}

export function pluriel(n: number, singulier: string, plurielForme = `${singulier}s`): string {
  return `${n} ${n > 1 ? plurielForme : singulier}`
}
