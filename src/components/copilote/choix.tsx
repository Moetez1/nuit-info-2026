import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A native radio or checkbox styled as a chip. The real input stays in the
 * accessibility tree; the selected state is shown with a tick, not colour alone.
 */
export function Choix({
  type,
  name,
  value,
  checked,
  onChange,
  children,
  disabled,
}: {
  type: 'radio' | 'checkbox'
  name: string
  value: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <label className={cn('relative inline-flex', disabled && 'opacity-60')}>
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
      />
      <span
        className={cn(
          'pointer-events-none inline-flex min-h-11 items-center gap-2 rounded-sm border px-3.5 py-2 text-[0.9375rem] leading-tight transition-colors',
          'border-controle bg-vitrine text-encre peer-hover:border-encre',
          'peer-checked:border-klein peer-checked:bg-klein peer-checked:text-white',
          'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-klein',
        )}
      >
        <Check aria-hidden="true" className={cn('size-4 shrink-0', checked ? 'block' : 'hidden')} strokeWidth={2.5} />
        {children}
      </span>
    </label>
  )
}
