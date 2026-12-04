/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useRef } from 'react'
import { OEUVRES } from '@/data/oeuvres'
import { estSouvenir } from '@/data/types'
import { useMouvement } from '@/lib/mouvement'
import { paletteDe } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { dessinerEmbleme, INSTANTS } from './dessins'

const DUREE_BOUCLE = 10_000

interface Props {
  id: string
  taille: number
  anime?: boolean
  temps?: number
  className?: string
  fluide?: boolean
}

export function Embleme({ id, taille, anime = false, temps, className, fluide = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mouvement = useMouvement()

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const oeuvre = OEUVRES.find((o) => o.id === id)
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    c.width = Math.round(taille * ratio)
    c.height = Math.round(taille * ratio)
    const options = {
      id,
      palette: paletteDe(id),
      souvenir: oeuvre ? estSouvenir(oeuvre) : false,
      nettete: oeuvre?.nettete ?? null,
      taille,
    }
    const peindre = (t: number) => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, taille, taille)
      dessinerEmbleme(ctx, { ...options, t })
    }
    if (temps !== undefined || !anime || !mouvement) {
      peindre(temps ?? INSTANTS[id] ?? 0.6)
      return
    }
    let visible = false
    let boucle = 0
    const depart = performance.now() - (INSTANTS[id] ?? 0) * DUREE_BOUCLE
    const image = () => {
      if (!visible) return
      peindre(((performance.now() - depart) % DUREE_BOUCLE) / DUREE_BOUCLE)
      boucle = requestAnimationFrame(image)
    }
    peindre(INSTANTS[id] ?? 0.6)
    const obs = new IntersectionObserver(([e]) => {
      const avant = visible
      visible = e.isIntersecting
      if (visible && !avant) boucle = requestAnimationFrame(image)
      if (!visible) cancelAnimationFrame(boucle)
    })
    obs.observe(c)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(boucle)
    }
  }, [id, taille, anime, temps, mouvement])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn('block shrink-0', className)}
      style={fluide ? { aspectRatio: '1 / 1' } : { width: taille, height: taille }}
    />
  )
}
