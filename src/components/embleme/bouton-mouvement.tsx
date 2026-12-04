/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { definirMouvement, useMouvement } from '@/lib/mouvement'
import { cn } from '@/lib/utils'

export function BoutonMouvement({ className }: { className?: string }) {
  const actif = useMouvement()
  return (
    <button
      type="button"
      aria-label={actif ? 'Mettre les animations en pause' : 'Animer les emblèmes'}
      onClick={() => definirMouvement(!actif)}
      className={cn(
        'inline-flex min-h-9 items-center gap-2 rounded-full border border-ligne bg-fond/70 px-3 text-sm text-texte-2 backdrop-blur hover:border-texte-2 hover:text-texte',
        className,
      )}
    >
      <span aria-hidden="true" className="flex h-3 w-3 items-center justify-center gap-[3px]">
        {actif ? (
          <>
            <span className="h-3 w-[3px] rounded-sm bg-current" />
            <span className="h-3 w-[3px] rounded-sm bg-current" />
          </>
        ) : (
          <span className="h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
        )}
      </span>
      {actif ? 'Pause' : 'Animer'}
    </button>
  )
}
