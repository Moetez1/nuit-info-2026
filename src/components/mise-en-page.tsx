import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { LienAncre } from '@/components/lien-ancre'
import { allerA } from '@/lib/navigation'

function Entete() {
  return (
    <header className="z-30 border-b border-trait bg-platre/95 backdrop-blur supports-[backdrop-filter]:bg-platre/80 sm:sticky sm:top-0">
      <div className="contenu flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" className="group flex items-baseline gap-2 text-encre no-underline">
          <span className="text-lg font-bold tracking-tight" style={{ fontStretch: '112%' }}>
            Musée des réussites
          </span>
          <span className="text-sm text-brume">2006–2046</span>
        </Link>
        <nav aria-label="Navigation principale">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.9375rem]">
            <li>
              <LienAncre ancre="plan" className="lien-discret text-encre">
                Les salles
              </LienAncre>
            </li>
            <li>
              <LienAncre ancre="frise" className="lien-discret text-encre">
                La frise
              </LienAncre>
            </li>
            <li>
              <Link href="/copilote" className="lien-discret text-encre">
                Comment marche notre copilote&nbsp;?
              </Link>
            </li>
            <li>
              <LienAncre
                ancre="composer"
                className="inline-flex min-h-10 items-center rounded-sm bg-klein px-4 font-semibold text-white no-underline hover:bg-encre"
              >
                Composer ma visite
              </LienAncre>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

function Pied() {
  return (
    <footer className="mt-24 border-t border-trait bg-vitrine">
      <div className="contenu grid gap-8 py-10 text-[0.9375rem] text-brume sm:grid-cols-2">
        <div className="max-w-prose space-y-2">
          <p className="font-semibold text-encre">Musée des réussites 2006–2046</p>
          <p>
            Créé pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein. Les œuvres datées après 2026 sont des
            souvenirs du futur : des fictions.
          </p>
          <p>Aucun cookie, aucun traceur, polices hébergées sur ce site.</p>
        </div>
        <nav aria-label="Liens de pied de page">
          <ul className="space-y-2">
            <li>
              <Link href="/copilote" className="lien-discret text-encre">
                Comment marche notre copilote&nbsp;?
              </Link>
            </li>
            <li>
              <Link href="/copilote#scenarios" className="lien-discret text-encre">
                Scénarios de test pour le jury
              </Link>
            </li>
            <li>
              <Link href="/copilote#accessibilite" className="lien-discret text-encre">
                Accessibilité
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}

/**
 * After each client-side navigation: scroll to the #anchor, or to the top, and move focus to the
 * new page's title so screen-reader users hear where they are. Pages are lazy-loaded, so we wait
 * for a title element we have not handled yet (the outgoing page's title may still be mounted).
 */
function GestionNavigation() {
  const [location] = useLocation()
  const titresVus = useRef(new WeakSet<Element>())
  const premier = useRef(true)

  useEffect(() => {
    const estPremier = premier.current
    premier.current = false
    const ancre = decodeURIComponent(window.location.hash.slice(1))
    let essais = 0
    const id = window.setInterval(() => {
      essais++
      const titre = document.getElementById('titre-page')
      const nouveau = titre && !titresVus.current.has(titre)
      if (!nouveau && essais < 80) return
      window.clearInterval(id)
      if (titre) titresVus.current.add(titre)
      // The new page already placed focus itself (e.g. a jury scenario focusing the submit button).
      const actif = document.activeElement
      if (actif && actif !== titre && document.getElementById('contenu')?.contains(actif)) return
      if (ancre && allerA(ancre)) return
      if (estPremier) return // first load: leave focus and scroll to the browser
      window.scrollTo(0, 0)
      titre?.focus({ preventScroll: true })
    }, 25)
    return () => window.clearInterval(id)
  }, [location])

  return null
}

export function MiseEnPage({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-sm bg-klein px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <GestionNavigation />
      <Entete />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Pied />
    </>
  )
}
