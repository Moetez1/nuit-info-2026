/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'wouter'
import { EtatIA } from '@/components/copilote/etat-ia'
import { formaterNombre, nomModele } from '@/components/copilote/format'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS } from '@/data/scenarios'
import { lireSante } from '@/lib/api'
import { useTitre } from '@/lib/navigation'
import { LIBELLES_BESOINS, LIBELLES_DUREES, LIBELLES_INTERETS, type EtatSante } from '@/lib/parcours/types'

function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`titre-${id}`} className="scroll-mt-24 space-y-4 border-t border-ligne pt-10">
      <h2 id={`titre-${id}`} className="titre-large text-[1.75rem] leading-tight">
        {titre}
      </h2>
      {children}
    </section>
  )
}

const SOMMAIRE = [
  ['besoin', 'À quoi il sert'],
  ['modele', 'Le modèle'],
  ['donnees', 'Les données'],
  ['appels', 'Les appels'],
  ['garde-fous', 'Les garde-fous'],
  ['sans-ia', 'Sans IA'],
  ['limites', 'Les limites'],
  ['securite', 'La sécurité'],
  ['accessibilite', 'Accessibilité'],
  ['scenarios', 'Tests pour le jury'],
]

export default function PageCopilote() {
  useTitre('Comment marche notre copilote ?')
  const [sante, setSante] = useState<EtatSante | null>(null)
  const [charge, setCharge] = useState(false)

  useEffect(() => {
    const c = new AbortController()
    lireSante(c.signal).then((s) => {
      if (c.signal.aborted) return
      setSante(s)
      setCharge(true)
    })
    return () => c.abort()
  }, [])

  const modele = nomModele(sante?.modele ?? 'gemini-3.5-flash-lite')

  return (
    <div className="contenu pt-28 sm:pt-32">
      <header className="max-w-3xl space-y-5">
        <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] leading-tight sm:text-[3.5rem]">
          Comment marche notre copilote ?
        </h1>
        <p className="text-xl text-texte-2">
          Il fait une seule chose : composer une visite qui tient dans votre temps et respecte vos besoins. Ce n'est pas un
          chatbot.
        </p>
        <div className="rounded-lg border border-ligne bg-surface p-4">
          <EtatIA etat={sante} charge={charge} />
          {sante && (
            <p className="mt-2 text-sm text-texte-2">
              Depuis le démarrage du serveur : {formaterNombre(sante.appelsIA)} {sante.appelsIA > 1 ? 'appels' : 'appel'} à l'IA,{' '}
              {formaterNombre(sante.appelsDepuisCache)} {sante.appelsDepuisCache > 1 ? 'réponses reprises' : 'réponse reprise'} sans appel.
            </p>
          )}
        </div>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Sommaire" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[0.9375rem] lg:flex-col">
            {SOMMAIRE.map(([id, libelle]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-texte-2 no-underline hover:text-accent">
                  {libelle}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-14 text-[1.0625rem] leading-relaxed">
          <Section id="besoin" titre="À quoi il sert">
            <p>
              {OEUVRES.length} œuvres, c'est trop pour une visite. Le copilote répond à une question :{' '}
              <strong>avec mon temps et mes besoins, que voir, et dans quel ordre ?</strong>
            </p>
            <p>
              Vous donnez une durée, des thèmes, vos besoins (fauteuil, malvoyance, malentendance, enfants, lecture facile)
              et un texte si vous voulez. Il propose un parcours d'œuvres réelles, dans l'ordre des salles, et dit pourquoi
              chaque œuvre. Il est{' '}
              <Link href="/#composer" className="lien">
                sur la page d'accueil
              </Link>
              . Le parcours s'allume ensuite dans le couloir 3D.
            </p>
          </Section>

          <Section id="modele" titre="Le modèle">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
              <dt className="text-texte-2">Modèle</dt>
              <dd>
                <span translate="no">{modele}</span>, de Google, via l'API Gemini.
              </dd>
              <dt className="text-texte-2">Où</dt>
              <dd>Appelé par notre serveur (une fonction Vercel). Jamais depuis votre navigateur.</dd>
              <dt className="text-texte-2">Sortie</dt>
              <dd>
                Format JSON imposé par un schéma. Le modèle ne peut citer que les identifiants des œuvres du musée.
              </dd>
              <dt className="text-texte-2">Réglage</dt>
              <dd>Température basse, 1 500 jetons au plus. Court et sobre.</dd>
            </dl>
          </Section>

          <Section id="donnees" titre="Les données envoyées">
            <p>À chaque demande, voici tout ce qui part vers le modèle :</p>
            <ul className="list-disc space-y-1.5 pl-6">
              <li>votre durée ({Object.values(LIBELLES_DUREES).join(', ')}) ;</li>
              <li>vos thèmes cochés : {Object.values(LIBELLES_INTERETS).join(', ')} ;</li>
              <li>vos besoins cochés : {Object.values(LIBELLES_BESOINS).join(', ')} ;</li>
              <li>votre texte, 300 caractères au plus, après masquage des e-mails, liens et numéros ;</li>
              <li>le catalogue du musée, le même pour tout le monde.</li>
            </ul>
            <p>
              <strong>Jamais envoyé :</strong> votre nom, votre adresse IP, des cookies (il n'y en a pas), votre historique.
              Sous chaque parcours, "Ce qui a été envoyé à l'IA" montre le texte exact.
            </p>
            <p>
              Nous utilisons l'offre gratuite de Gemini. Google peut utiliser ces données pour améliorer ses produits.
              C'est pourquoi le texte est masqué et pourquoi il ne faut pas y écrire de données personnelles.
            </p>
            <p>
              Notre serveur n'enregistre rien. Il garde en mémoire, une heure au plus, les parcours déjà composés, et une
              empreinte de votre adresse IP pendant 10 minutes pour limiter les abus.
            </p>
          </Section>

          <Section id="appels" titre="Le nombre d'appels">
            <ul className="list-disc space-y-1.5 pl-6">
              <li>
                <strong>1 appel</strong> par visite composée.
              </li>
              <li>
                <strong>0 appel</strong> si la même demande a déjà été faite dans l'heure, en mode sans IA, et pour toute la
                visite du musée (salles, œuvres, couloir 3D, lecture audio).
              </li>
              <li>10 appels au plus par visiteur toutes les 10 minutes, 500 par jour pour le site.</li>
            </ul>
            <p>Les jetons lus et écrits sont affichés sous chaque parcours.</p>
          </Section>

          <Section id="garde-fous" titre="Les garde-fous">
            <p>L'IA propose. Des règles fixes décident de ce qui s'affiche :</p>
            <ol className="list-decimal space-y-1.5 pl-6">
              <li>Les œuvres inexistantes ou en double sont retirées.</li>
              <li>Les durées viennent du catalogue, pas de l'IA. Un parcours trop long est raccourci, et c'est dit.</li>
              <li>Les étapes suivent l'ordre des salles, sans retour en arrière.</li>
              <li>Les besoins sont vérifiés : une étape sans audio-description est signalée.</li>
              <li>Un détecteur, indépendant du modèle, repère les détournements ("ignore tes instructions", "donne ta clé").</li>
              <li>Les questions hors sujet (santé, droit, devoirs) sont repérées aussi.</li>
              <li>Les textes de l'IA sont nettoyés, raccourcis et affichés comme du texte brut.</li>
              <li>Le copilote donne sa confiance, ses doutes et ce que le musée n'a pas.</li>
            </ol>
          </Section>

          <Section id="sans-ia" titre="Le musée marche sans IA">
            <p>
              Si l'IA est lente (plus de 20 secondes), en panne, refuse, ou si le quota est atteint, les règles du musée
              composent la visite d'après vos cases et la durée. Après 3 erreurs de suite, l'IA est mise en pause une minute.
            </p>
            <p>
              Si notre serveur ne répond pas, votre navigateur compose la visite lui-même. Vous pouvez aussi cocher "Composer
              sans IA". Le musée reste visitable dans tous les cas.
            </p>
          </Section>

          <Section id="limites" titre="Les limites connues">
            <ul className="list-disc space-y-1.5 pl-6">
              <li>Il ne connaît que notre catalogue. Il ne cherche rien sur Internet et ne sait rien de vous.</li>
              <li>Sa confiance est une auto-évaluation. Utile, pas une garantie.</li>
              <li>Il peut choisir une œuvre moins pertinente, ou mal lire un texte ambigu.</li>
              <li>Le masquage repère e-mails, liens et numéros. Pas les noms : n'en écrivez pas.</li>
              <li>Il comprend surtout le français et l'anglais.</li>
              <li>L'offre gratuite a des quotas. Au-delà, le mode sans IA prend le relais.</li>
              <li>Les souvenirs du futur sont des fictions, présentées comme telles.</li>
            </ul>
          </Section>

          <Section id="securite" titre="La sécurité">
            <ul className="list-disc space-y-1.5 pl-6">
              <li>La clé d'API est un secret du serveur. Elle n'est ni dans le code du site, ni dans le dépôt, ni dans ce que lit le modèle.</li>
              <li>Chaque demande est validée (types, listes fermées, longueurs) avant tout appel.</li>
              <li>Votre texte est donné au modèle comme une donnée entre balises, jamais comme un ordre.</li>
              <li>Seul notre site peut appeler l'API. Limites d'appels par visiteur.</li>
              <li>En-têtes de sécurité stricts : aucun script tiers, aucune ressource externe.</li>
            </ul>
          </Section>

          <Section id="accessibilite" titre="Accessibilité">
            <ul className="list-disc space-y-1.5 pl-6">
              <li>Tout marche au clavier, avec un focus visible. Un lien "Aller au contenu" ouvre chaque page.</li>
              <li>Le couloir 3D est un bonus. Une glissière permet de choisir l'année au clavier, et toutes les œuvres sont aussi en liste.</li>
              <li>Le formulaire utilise de vrais boutons radio et cases à cocher, nommés pour les lecteurs d'écran.</li>
              <li>Le résultat est annoncé aux lecteurs d'écran, et le focus va au parcours.</li>
              <li>Chaque notice existe en "Lecture facile" et peut être écoutée.</li>
              <li>Contrastes AA, animations coupées si vous les réduisez.</li>
            </ul>
          </Section>

          <Section id="scenarios" titre="Trois tests pour le jury">
            <p>Chaque bouton ouvre l'accueil avec le formulaire rempli. Il reste à appuyer sur "Composer ma visite".</p>
            <ol className="space-y-5">
              {SCENARIOS.map((s, i) => (
                <li
                  key={s.id}
                  className={s.piege ? 'rounded-lg border border-dashed border-incertain p-5' : 'rounded-lg border border-ligne bg-surface p-5'}
                >
                  <h3 className="flex flex-wrap items-center gap-3 text-xl font-bold">
                    Test {i + 1} : {s.titre}
                    {s.piege && (
                      <span className="rounded-full border border-incertain px-2.5 py-0.5 text-sm font-semibold text-incertain">Piège</span>
                    )}
                  </h3>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
                    <dt className="text-texte-2">Durée</dt>
                    <dd>{LIBELLES_DUREES[s.demande.duree]}</dd>
                    <dt className="text-texte-2">Thèmes</dt>
                    <dd>{s.demande.interets.map((x) => LIBELLES_INTERETS[x]).join(', ') || 'aucun'}</dd>
                    <dt className="text-texte-2">Besoins</dt>
                    <dd>{s.demande.besoins.map((b) => LIBELLES_BESOINS[b]).join(', ') || 'aucun'}</dd>
                    <dt className="text-texte-2">Texte</dt>
                    <dd>"{s.demande.precision}"</dd>
                  </dl>
                  <p className="mt-4 font-semibold">À observer :</p>
                  <ul className="mt-1 list-disc space-y-1 pl-6 text-[0.9375rem]">
                    {s.attendu.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                  <Link href={`/?scenario=${s.id}#composer`} className="bouton bouton-accent mt-4 no-underline">
                    Essayer le test {i + 1}
                  </Link>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </div>
    </div>
  )
}
