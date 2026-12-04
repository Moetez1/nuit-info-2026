/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect } from 'react'

const NOM_SITE = 'Musée des réussites 2006–2046'

export function useTitre(titre: string | null): void {
  useEffect(() => {
    document.title = titre ? `${titre} | ${NOM_SITE}` : NOM_SITE
  }, [titre])
}

export function allerA(id: string): boolean {
  const cible = document.getElementById(id)
  if (!cible) return false
  if (!cible.hasAttribute('tabindex')) cible.setAttribute('tabindex', '-1')
  cible.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  cible.focus({ preventScroll: true })
  return true
}
