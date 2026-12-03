import { Fragment, useMemo } from 'react'
import { useSearch } from 'wouter'
import { Cartel } from '@/components/cartel'
import { PanneauCopilote } from '@/components/copilote/panneau'
import { FriseHero } from '@/components/frise-hero'
import { PlanMusee } from '@/components/plan-musee'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS } from '@/data/scenarios'
import { ANNEE_PRESENT, estSouvenir } from '@/data/types'
import { useTitre } from '@/lib/navigation'

const NB_ARCHIVES = OEUVRES.filter((o) => !estSouvenir(o)).length
const NB_SOUVENIRS = OEUVRES.length - NB_ARCHIVES

export default function Accueil() {
  useTitre(null)
  const recherche = useSearch()
  const scenario = useMemo(() => {
    const id = new URLSearchParams(recherche).get('scenario')
    return SCENARIOS.find((s) => s.id === id)
  }, [recherche])

  return (
    <>
      <section aria-labelledby="titre-page" className="contenu pt-10 sm:pt-16">
        <FriseHero />
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-5">
            <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] leading-[1.05] outline-none sm:text-[3.5rem]">
              Quarante ans de réussites humaines
            </h1>
            <div className="max-w-[40ch] space-y-4 text-lg">
              <p>
                De 2006 à 2026, {NB_ARCHIVES} archives vérifiées. De 2027 à 2046, {NB_SOUVENIRS} souvenirs du futur,
                rapportés par des étudiants projetés vingt ans plus loin.
              </p>
              <p>
                Ces souvenirs s'effacent un peu plus chaque jour. Venez les voir pendant qu'ils sont encore nets.
              </p>
            </div>
          </div>
          <div className="lg:col-span-7">
            {/* Remount with the scenario's values when the jury opens a test scenario. */}
            <PanneauCopilote key={scenario?.id ?? 'libre'} initial={scenario?.demande} />
          </div>
        </div>
      </section>

      <section id="plan" aria-labelledby="titre-plan" className="contenu mt-24 scroll-mt-24">
        <h2 id="titre-plan" className="titre-large text-[2rem]">
          Le plan du musée
        </h2>
        <p className="mt-2 mb-6 max-w-prose text-brume">Cinq salles en enfilade, de l'entrée à la sortie.</p>
        <PlanMusee />
      </section>

      <section id="frise" aria-labelledby="titre-frise" className="contenu mt-24 scroll-mt-24">
        <h2 id="titre-frise" className="titre-large text-[2rem]">
          La frise, de 2006 à 2046
        </h2>
        <p className="mt-2 mb-8 max-w-prose text-brume">Toutes les œuvres, dans l'ordre du temps.</p>
        <ol className="space-y-8">
          {OEUVRES.map((o, i) => (
            <Fragment key={o.id}>
              {estSouvenir(o) && !estSouvenir(OEUVRES[i - 1] ?? o) && (
                <li className="py-4">
                  <div className="flex items-center gap-4 text-klein">
                    <span className="h-1 flex-1 bg-klein" aria-hidden="true" />
                    <p className="text-center font-semibold">
                      Aujourd'hui, {ANNEE_PRESENT}. Au-delà, des souvenirs du futur.
                    </p>
                    <span className="h-1 flex-1 bg-klein" aria-hidden="true" />
                  </div>
                </li>
              )}
              <li>
                <Cartel oeuvre={o} />
              </li>
            </Fragment>
          ))}
        </ol>
      </section>
    </>
  )
}
