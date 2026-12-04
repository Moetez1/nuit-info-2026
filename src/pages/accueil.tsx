/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useMemo } from 'react'
import { useSearch } from 'wouter'
import { ListeOeuvres } from '@/components/carte-oeuvre'
import { PanneauCopilote } from '@/components/copilote/panneau'
import { Couloir } from '@/components/couloir/couloir'
import { PlanMusee } from '@/components/plan-musee'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS } from '@/data/scenarios'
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
        <h2 id="titre-frise" className="titre-large text-[2.4rem] leading-none sm:text-[4rem]">
          Toutes les œuvres
        </h2>
        <ListeOeuvres oeuvres={OEUVRES} className="mt-16 grid gap-x-10 gap-y-20 sm:mt-20 sm:grid-cols-2 lg:grid-cols-3" />
      </section>

      <section id="plan" aria-labelledby="titre-plan" className="contenu mt-44 scroll-mt-24 sm:mt-64">
        <h2 id="titre-plan" className="titre-large text-[2.4rem] leading-none sm:text-[4rem]">
          Cinq salles
        </h2>
        <PlanMusee />
      </section>
    </>
  )
}
