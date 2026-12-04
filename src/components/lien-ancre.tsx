/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import type { ComponentProps, MouseEvent } from 'react'
import { useLocation } from 'wouter'
import { allerA } from '@/lib/navigation'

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
