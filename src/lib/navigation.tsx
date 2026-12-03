import { useEffect, type ComponentProps, type MouseEvent } from 'react'
import { useLocation } from 'wouter'

const NOM_SITE = 'Musée des réussites 2006–2046'

/** Sets the document title for the current page. */
export function useTitre(titre: string | null): void {
  useEffect(() => {
    document.title = titre ? `${titre} | ${NOM_SITE}` : NOM_SITE
  }, [titre])
}

/** Scrolls to an element by id and moves keyboard focus to it. */
export function allerA(id: string): boolean {
  const cible = document.getElementById(id)
  if (!cible) return false
  if (!cible.hasAttribute('tabindex')) cible.setAttribute('tabindex', '-1')
  cible.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  cible.focus({ preventScroll: true })
  return true
}

/**
 * Link to a section of the home page ("/#composer"). Works from any page:
 * on the home page it scrolls, elsewhere it navigates and the home page scrolls on arrival.
 */
export function LienAncre({ ancre, onClick, ...props }: ComponentProps<'a'> & { ancre: string }) {
  const [location, naviguer] = useLocation()
  function surClic(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    if (location === '/') {
      history.replaceState(null, '', `/#${ancre}`)
      allerA(ancre)
    } else {
      naviguer(`/#${ancre}`)
    }
  }
  return <a href={`/#${ancre}`} onClick={surClic} {...props} />
}
