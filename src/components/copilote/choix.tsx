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
  const Marque = checked ? Check : Icone
  return (
    <label className={cn('relative flex', grand && 'min-w-[8.5rem] flex-1')}>
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={cn(
          'peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0',
          grand ? 'rounded-lg' : 'rounded-full',
        )}
      />
      <span
        className={cn(
          'pointer-events-none flex w-full items-center border text-left transition-colors',
          'border-ligne text-texte peer-hover:border-controle',
          'peer-checked:border-accent peer-checked:bg-accent/12',
          'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent',
          grand
            ? 'min-h-14 rounded-lg bg-surface px-4 py-2.5 sm:min-h-[4.25rem]'
            : 'min-h-11 gap-2 rounded-full px-3.5 py-2',
        )}
      >
        {grand ? (
          <span className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 sm:grid-cols-[1fr_auto] sm:gap-y-0.5">
            <span className="text-lg leading-tight font-semibold">{children}</span>
            {detail && <span className="text-right text-sm text-texte-2 sm:order-last sm:col-span-2 sm:text-left">{detail}</span>}
            <Check
              aria-hidden="true"
              strokeWidth={2.75}
              className={cn('size-4 shrink-0 text-accent', checked ? 'opacity-100' : 'opacity-0')}
            />
          </span>
        ) : (
          <>
            {Marque && (
              <Marque
                aria-hidden="true"
                strokeWidth={checked ? 2.75 : 2}
                className={cn('size-4 shrink-0', checked ? 'text-accent' : 'text-texte-2')}
              />
            )}
            <span className="text-[0.9375rem] leading-tight">{children}</span>
          </>
        )}
      </span>
    </label>
  )
}
