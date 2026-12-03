const NOMS: Record<string, string> = {
  'claude-opus-5-5': 'Claude Opus 5.5',
  'claude-sonnet-5-5': 'Claude Sonnet 5.5',
  'claude-haiku-5-5': 'Claude Haiku 5.5',
  'claude-opus-4-8': 'Claude Opus 4.8',
  'claude-opus-5': 'Claude Opus 5',
}

/** Human name of a model id; unknown ids are shown as-is. */
export function nomModele(id: string | null | undefined): string {
  if (!id) return 'IA'
  return NOMS[id] ?? id
}

const nombre = new Intl.NumberFormat('fr-FR')
export function formaterNombre(n: number): string {
  return nombre.format(n)
}

export function pluriel(n: number, singulier: string, plurielForme = `${singulier}s`): string {
  return `${n} ${n > 1 ? plurielForme : singulier}`
}
