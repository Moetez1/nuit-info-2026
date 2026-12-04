/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'wouter'
import { BoutonMouvement } from '@/components/embleme/bouton-mouvement'
import { Embleme } from '@/components/embleme/embleme'
import { LienAncre } from '@/components/lien-ancre'
import { OEUVRES } from '@/data/oeuvres'
import { SALLES } from '@/data/salles'
import { ANNEE_PRESENT, estSouvenir } from '@/data/types'
import { useAnnee } from '@/lib/annee'
import { paletteDe, PALETTES_SALLES } from '@/lib/palettes'
import { cn } from '@/lib/utils'

function position(annee: number): string {
  return `${((annee - 2006) / 40) * 100}%`
}

function Frise() {
  const annee = useAnnee()
  return (
    <div aria-hidden="true" className="relative hidden h-11 w-[min(30vw,440px)] lg:block">
      <span className="absolute top-[45%] left-0 h-px w-1/2 bg-texte-2/50" />
      <span className="absolute top-[45%] right-0 w-1/2 border-t border-dashed border-accent/50" />
      {OEUVRES.map((o) => (
        <span
          key={o.id}
          className={cn('absolute top-[45%] h-2.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full', estSouvenir(o) && 'opacity-60')}
          style={{ left: position(o.annee), background: paletteDe(o.id).principale }}
        />
      ))}
      <span className="absolute top-[45%] h-3.5 w-px -translate-y-1/2 bg-accent" style={{ left: position(ANNEE_PRESENT) }} />
      <span
        className={cn('frise-curseur', annee === null && 'opacity-0')}
        style={{ left: position(annee ?? ANNEE_PRESENT) }}
      >
        <b>{annee ?? ANNEE_PRESENT}</b>
      </span>
      <span className="absolute bottom-0 left-0 text-[0.6875rem] text-texte-2">2006</span>
      <span className="absolute right-0 bottom-0 text-[0.6875rem] text-texte-2">2046</span>
    </div>
  )
}

function PlanDialogue() {
  const dialogue = useRef<HTMLDialogElement>(null)
  const [location] = useLocation()

  useEffect(() => {
    dialogue.current?.close()
  }, [location])

  const fermer = () => dialogue.current?.close()

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogue.current?.showModal()}
        className="bouton-plan"
      >
        <span aria-hidden="true" className="grille-plan">
          <i />
          <i />
          <i />
          <i />
        </span>
        Plan
      </button>
      <dialog ref={dialogue} aria-labelledby="titre-plan-musee" className="plan-dialogue">
        <div className="contenu flex min-h-full flex-col py-6 sm:py-8">
          <div className="flex items-center justify-between gap-4">
            <p id="titre-plan-musee" className="text-sm tracking-[0.2em] text-texte-2 uppercase">
              Plan du musée
            </p>
            <button type="button" onClick={fermer} className="bouton bouton-ligne min-h-10 px-4">
              Fermer
            </button>
          </div>

          <div className="mt-10 grid flex-1 gap-14 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-24">
            <nav aria-label="Les salles">
              <ol className="border-t border-ligne">
                {SALLES.map((salle) => {
                  const palette = PALETTES_SALLES[salle.id]
                  const oeuvres = OEUVRES.filter((o) => o.salle === salle.id).sort((a, b) => a.annee - b.annee)
                  return (
                    <li key={salle.id} className="ligne-salle relative border-b border-ligne" style={{ ['--teinte' as string]: palette.principale }}>
                      <Link
                        href={`/salles/${salle.id}`}
                        onClick={fermer}
                        className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-5 text-texte no-underline sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:py-6"
                      >
                        <span className="text-sm text-texte-2 tabular-nums">0{salle.ordre}</span>
                        <span className="nom-salle titre-large text-[1.75rem] leading-none sm:text-[2.6rem]">{salle.nom}</span>
                        <span aria-hidden="true" className="col-start-2 flex gap-1.5 sm:col-start-3">
                          {oeuvres.map((o) => (
                            <Embleme key={o.id} id={o.id} taille={30} />
                          ))}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </nav>

            <div className="space-y-10">
              <ul className="space-y-4 text-lg">
                <li>
                  <LienAncre ancre="frise" onClick={fermer} className="lien">
                    Toutes les œuvres
                  </LienAncre>
                </li>
                <li>
                  <LienAncre ancre="composer" onClick={fermer} className="lien">
                    Composer ma visite
                  </LienAncre>
                </li>
                <li>
                  <Link href="/copilote" onClick={fermer} className="lien">
                    Comment marche notre copilote ?
                  </Link>
                </li>
                <li>
                  <Link href="/copilote#scenarios" onClick={fermer} className="lien">
                    Tests pour le jury
                  </Link>
                </li>
              </ul>
              <div className="space-y-3 border-t border-ligne pt-6 text-sm text-texte-2">
                <p>Les œuvres après {ANNEE_PRESENT} sont des souvenirs du futur, des fictions.</p>
                <BoutonMouvement />
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}

export function Entete() {
  const [solide, setSolide] = useState(false)

  useEffect(() => {
    const surDefilement = () => setSolide(window.scrollY > 24)
    surDefilement()
    window.addEventListener('scroll', surDefilement, { passive: true })
    return () => window.removeEventListener('scroll', surDefilement)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500',
        solide ? 'border-b border-ligne/70 bg-fond/80 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-fond/70 to-transparent',
      )}
    >
      <div className="contenu flex h-16 items-center justify-between gap-6 sm:h-[4.5rem]">
        <Link href="/" className="flex shrink-0 items-baseline gap-2 text-texte no-underline">
          <span className="text-lg font-bold tracking-tight" style={{ fontStretch: '115%' }}>
            Musée des réussites
          </span>
          <span className="hidden text-sm text-texte-2 tabular-nums sm:inline">2006-2046</span>
        </Link>
        <Frise />
        <nav aria-label="Navigation principale">
          <ul className="flex items-center gap-x-2 sm:gap-x-3">
            <li className="hidden md:block">
              <Link href="/copilote" className="lien-nav">
                Le copilote
              </Link>
            </li>
            <li>
              <PlanDialogue />
            </li>
            <li className="hidden sm:block">
              <LienAncre ancre="composer" className="bouton bouton-accent min-h-10 px-4 text-[0.9375rem] no-underline">
                Composer
              </LienAncre>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
