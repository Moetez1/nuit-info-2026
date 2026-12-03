import type { ComponentProps, MouseEvent } from 'react'
import { useLocation } from 'wouter'
import { allerA } from '@/lib/navigation'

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
