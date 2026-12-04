/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Fragment, useMemo } from 'react'
import { useSearch } from 'wouter'
import { CarteOeuvre } from '@/components/carte-oeuvre'
import { PanneauCopilote } from '@/components/copilote/panneau'
import { Couloir } from '@/components/couloir/couloir'
import { PlanMusee } from '@/components/plan-musee'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS } from '@/data/scenarios'
import { ANNEE_PRESENT, estSouvenir } from '@/data/types'
import { useTitre } from '@/lib/navigation'

export default function Accueil() {
  useTitre(null)
  const recherche = useSearch()
  const scenario = useMemo(() => {
    const id = new URLSearchParams(recherche).get('scenario')
    return SCENARIOS.find((s) => s.id === id)
  }, [recherche])

  return (
    <>
      <Couloir />

      <div className="contenu relative z-10 pt-36 sm:pt-52">
        <PanneauCopilote key={scenario?.id ?? 'libre'} initial={scenario?.demande} />
      </div>

      <section id="frise" aria-labelledby="titre-frise" className="contenu mt-44 scroll-mt-24 sm:mt-64">
        <p className="text-sm tracking-[0.2em] text-texte-2 uppercase">La collection</p>
        <h2 id="titre-frise" className="titre-large mt-4 text-[2.4rem] leading-none sm:text-[4rem]">
          Toutes les œuvres
        </h2>
        <p className="mt-5 max-w-prose text-lg text-texte-2">De 2006 à 2046, dans l'ordre du temps.</p>
        <ol className="mt-16 grid gap-x-10 gap-y-20 sm:mt-20 sm:grid-cols-2 lg:grid-cols-3">
          {OEUVRES.map((o, i) => (
            <Fragment key={o.id}>
              {estSouvenir(o) && !estSouvenir(OEUVRES[i - 1] ?? o) && (
                <li className="col-span-full py-6">
                  <div className="flex items-center gap-6 text-accent">
                    <span className="h-px flex-1 bg-accent/60" aria-hidden="true" />
                    <p className="text-center font-semibold">{ANNEE_PRESENT}, aujourd'hui. Après : souvenirs du futur.</p>
                    <span className="h-px flex-1 border-t border-dashed border-accent/60" aria-hidden="true" />
                  </div>
                </li>
              )}
              <li>
                <CarteOeuvre oeuvre={o} />
              </li>
            </Fragment>
          ))}
        </ol>
      </section>

      <section id="plan" aria-labelledby="titre-plan" className="contenu mt-44 scroll-mt-24 sm:mt-64">
        <p className="text-sm tracking-[0.2em] text-texte-2 uppercase">Le plan</p>
        <h2 id="titre-plan" className="titre-large mt-4 text-[2.4rem] leading-none sm:text-[4rem]">
          Cinq salles
        </h2>
        <p className="mt-5 mb-14 max-w-prose text-lg text-texte-2">De l'entrée à la sortie, chaque salle a sa couleur.</p>
        <PlanMusee />
      </section>
    </>
  )
}
