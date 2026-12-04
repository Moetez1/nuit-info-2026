/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { Link } from 'wouter'
import { useTitre } from '@/lib/navigation'

export default function Introuvable() {
  useTitre('Page introuvable')
  return (
    <div className="contenu space-y-5 pt-32">
      <p className="chiffres chiffres-contour text-[6rem]" aria-hidden="true">
        404
      </p>
      <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] outline-none">
        Cette salle n'existe pas, ou pas encore
      </h1>
      <p className="max-w-prose text-lg text-texte-2">Le lien est peut-être incomplet. Le bouton Plan mène à chaque salle.</p>
      <Link href="/" className="bouton bouton-accent no-underline">
        Revenir à l'accueil
      </Link>
    </div>
  )
}
