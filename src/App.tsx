/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { lazy, Suspense } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { MiseEnPage } from '@/components/mise-en-page'
import Accueil from '@/pages/accueil'
import Introuvable from '@/pages/introuvable'

const PageSalle = lazy(() => import('@/pages/salle'))
const PageOeuvre = lazy(() => import('@/pages/oeuvre'))
const PageCopilote = lazy(() => import('@/pages/copilote'))
const Atelier = import.meta.env.DEV ? lazy(() => import('@/pages/atelier')) : null

function Chargement() {
  return (
    <div className="contenu min-h-[100svh] pt-32" role="status">
      <p className="text-texte-2">Chargement de la page</p>
    </div>
  )
}

export default function App() {
  const [location] = useLocation()
  return (
    <MiseEnPage>
      <Suspense fallback={<Chargement />}>
        <Switch key={location}>
          <Route path="/" component={Accueil} />
          <Route path="/salles/:id">{(p) => <PageSalle id={p.id} />}</Route>
          <Route path="/oeuvres/:id">{(p) => <PageOeuvre id={p.id} />}</Route>
          <Route path="/copilote" component={PageCopilote} />
          {Atelier && <Route path="/atelier" component={Atelier} />}
          <Route component={Introuvable} />
        </Switch>
      </Suspense>
    </MiseEnPage>
  )
}
