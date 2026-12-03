import { Link } from 'wouter'
import { useTitre } from '@/lib/navigation'

export default function Introuvable() {
  useTitre('Page introuvable')
  return (
    <div className="contenu space-y-5 pt-16">
      <p className="chiffres-frise chiffres-contour text-[6rem]" aria-hidden="true">
        404
      </p>
      <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] outline-none">
        Cette salle n'existe pas, ou pas encore
      </h1>
      <p className="max-w-prose text-lg">Le lien est peut-être incomplet. Le reste du musée vous attend.</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-sm bg-klein px-5 font-semibold text-white no-underline hover:bg-encre">
        Revenir à l'accueil
      </Link>
    </div>
  )
}
