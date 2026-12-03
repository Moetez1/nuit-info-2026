import { lazy, Suspense } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { MiseEnPage } from '@/components/mise-en-page'
import Accueil from '@/pages/accueil'
import Introuvable from '@/pages/introuvable'

// Secondary pages are split out of the first download.
const PageSalle = lazy(() => import('@/pages/salle'))
const PageOeuvre = lazy(() => import('@/pages/oeuvre'))
const PageCopilote = lazy(() => import('@/pages/copilote'))

/** Full-height placeholder: the footer stays below the fold, so nothing jumps when the page arrives (CLS). */
function Chargement() {
  return (
    <div className="contenu min-h-[100svh] pt-16" role="status">
      <p className="text-brume">Chargement…</p>
    </div>
  )
}

export default function App() {
  const [location] = useLocation()
  return (
    <MiseEnPage>
      <Suspense fallback={<Chargement />}>
        {/* Keyed by path: each page gets a fresh title element and fresh state. */}
        <Switch key={location}>
          <Route path="/" component={Accueil} />
          <Route path="/salles/:id">{(p) => <PageSalle id={p.id} />}</Route>
          <Route path="/oeuvres/:id">{(p) => <PageOeuvre id={p.id} />}</Route>
          <Route path="/copilote" component={PageCopilote} />
          <Route component={Introuvable} />
        </Switch>
      </Suspense>
    </MiseEnPage>
  )
}
