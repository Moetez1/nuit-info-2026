/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import type { CSSProperties } from 'react'
import { Embleme } from '@/components/embleme/embleme'
import { PHOTOS } from '@/data/photos'
import { estSouvenir, type Oeuvre } from '@/data/types'
import { paletteDe } from '@/lib/palettes'
import { cn } from '@/lib/utils'

interface Props {
  oeuvre: Oeuvre
  grande?: boolean
  priorite?: boolean
  animerEmbleme?: boolean
  embleme?: boolean
  className?: string
}

export function aUnePhoto(id: string): boolean {
  return Boolean(PHOTOS[id])
}

export function PhotoOeuvre({ oeuvre, grande = false, priorite = false, animerEmbleme = false, embleme = true, className }: Props) {
  const palette = paletteDe(oeuvre.id)
  const souvenir = estSouvenir(oeuvre)
  const photo = PHOTOS[oeuvre.id]
  const style = {
    '--teinte-oeuvre': palette.principale,
    '--profonde-oeuvre': palette.profonde,
  } as CSSProperties
  return (
    <div className={cn('photo-musee', souvenir && 'photo-souvenir', grande && 'photo-grande', className)} style={style}>
      {photo ? (
        <img
          src={`/oeuvres/${oeuvre.id}-${grande ? 1600 : 640}.webp`}
          srcSet={grande ? `/oeuvres/${oeuvre.id}-640.webp 640w, /oeuvres/${oeuvre.id}-1600.webp 1600w` : undefined}
          sizes={grande ? '100vw' : undefined}
          alt=""
          width={grande ? 1600 : 640}
          height={grande ? 1000 : 400}
          loading={priorite ? 'eager' : 'lazy'}
          fetchPriority={priorite ? 'high' : 'auto'}
          decoding="async"
        />
      ) : (
        <span aria-hidden="true" className="photo-vide" />
      )}
      <span aria-hidden="true" className="photo-teinte" />
      <span aria-hidden="true" className="photo-voile" />
      {(embleme || !photo) && (
        <Embleme
          id={oeuvre.id}
          taille={grande ? 420 : 96}
          anime={animerEmbleme}
          fluide
          className={cn('photo-embleme', !photo && 'photo-embleme-seul')}
        />
      )}
    </div>
  )
}
