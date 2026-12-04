/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { Entete } from '@/components/entete'
import { publierAnnee } from '@/lib/annee'
import { allerA } from '@/lib/navigation'

function Pied() {
  return (
    <footer className="mt-44 border-t border-ligne bg-surface sm:mt-64">
      <div className="contenu grid gap-8 py-12 text-[0.9375rem] text-texte-2 sm:grid-cols-2">
        <div className="max-w-prose space-y-2">
          <p className="font-semibold text-texte">Musée des réussites 2006-2046</p>
          <p>Fait pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.</p>
          <p>Les œuvres après 2026 sont des fictions. Aucun cookie, aucun traceur.</p>
        </div>
        <nav aria-label="Liens de pied de page">
          <ul className="space-y-2">
            <li>
              <Link href="/copilote" className="lien">
                Comment marche notre copilote ?
              </Link>
            </li>
            <li>
              <Link href="/copilote#scenarios" className="lien">
                Scénarios de test pour le jury
              </Link>
            </li>
            <li>
              <Link href="/copilote#accessibilite" className="lien">
                Accessibilité
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}

function GestionNavigation() {
  const [location] = useLocation()
  const titresVus = useRef(new WeakSet<Element>())
  const premier = useRef(true)

  useEffect(() => {
    publierAnnee(null)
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
      const actif = document.activeElement
      if (actif && actif !== titre && document.getElementById('contenu')?.contains(actif)) return
      if (ancre && allerA(ancre)) return
      if (estPremier) return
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
        className="sr-only z-50 rounded-md bg-accent px-4 py-3 font-semibold text-sur-accent focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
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
