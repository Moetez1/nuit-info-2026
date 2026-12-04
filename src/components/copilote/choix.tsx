/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ProprietesChoix {
  type: 'radio' | 'checkbox'
  name: string
  value: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  icone?: LucideIcon
  detail?: string
  grand?: boolean
}

export function Choix({ type, name, value, checked, onChange, children, icone: Icone, detail, grand }: ProprietesChoix) {
  return (
    <label className={cn('relative flex', grand && 'flex-1 basis-[30%]')}>
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-lg opacity-0"
      />
      <span
        className={cn(
          'pointer-events-none flex w-full items-center gap-2.5 rounded-lg border text-left transition-colors',
          'border-ligne bg-surface text-texte peer-hover:border-controle',
          'peer-checked:border-accent peer-checked:bg-accent/12',
          'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent',
          grand ? 'min-h-20 flex-col items-start justify-center gap-1 px-4 py-3' : 'min-h-11 px-3.5 py-2',
        )}
      >
        <span className="flex w-full items-center gap-2.5">
          {Icone && <Icone aria-hidden="true" className={cn('size-[18px] shrink-0', checked ? 'text-accent' : 'text-texte-2')} />}
          <span className={cn('leading-tight', grand ? 'text-lg font-semibold' : 'text-[0.9375rem]')}>{children}</span>
          <Check
            aria-hidden="true"
            strokeWidth={2.75}
            className={cn('ml-auto size-4 shrink-0 text-accent', checked ? 'opacity-100' : 'opacity-0')}
          />
        </span>
        {detail && <span className="text-sm text-texte-2">{detail}</span>}
      </span>
    </label>
  )
}
