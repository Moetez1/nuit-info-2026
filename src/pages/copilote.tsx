import { Play, TriangleAlert } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'wouter'
import { formaterNombre, nomModele } from '@/components/copilote/format'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS } from '@/data/scenarios'
import { lireSante } from '@/lib/api'
import { LIBELLES_BESOINS, LIBELLES_DUREES, LIBELLES_INTERETS, type EtatSante } from '@/lib/parcours/types'
import { useTitre } from '@/lib/navigation'

function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`titre-${id}`} className="scroll-mt-24 space-y-4 border-t border-trait pt-8">
      <h2 id={`titre-${id}`} className="titre-large text-[1.75rem] leading-tight">
        {titre}
      </h2>
      {children}
    </section>
  )
}

export default function PageCopilote() {
  useTitre('Comment marche notre copilote ?')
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

  const modele = sante?.modele ?? 'claude-opus-5-5'

  return (
    <div className="contenu pt-10 sm:pt-14">
      <header className="max-w-3xl space-y-4">
        <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] leading-tight outline-none sm:text-[3.25rem]">
          Comment marche notre copilote&nbsp;?
        </h1>
        <p className="text-xl">
          Il fait une seule chose : composer une visite du musée qui tient dans votre temps et respecte vos besoins. Ce
          n'est pas un assistant généraliste.
        </p>
        <p className="text-[0.9375rem] text-brume" aria-live="polite">
          {!charge
            ? 'Lecture de l’état du copilote…'
            : sante
              ? `En ce moment : copilote ${sante.ia === 'disponible' ? 'disponible' : 'indisponible (mode sans IA)'}. ${formaterNombre(sante.appelsIA)} appel(s) à l'IA et ${formaterNombre(sante.appelsDepuisCache)} réponse(s) reprise(s) d'une demande identique depuis le démarrage de ce serveur.`
              : 'En ce moment : serveur injoignable. Les visites sont composées sur votre appareil, sans IA.'}
        </p>
      </header>

      <nav aria-label="Sommaire" className="mt-8 max-w-3xl">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
          {[
            ['besoin', 'À quoi il sert'],
            ['modele', 'Le modèle'],
            ['donnees', 'Les données envoyées'],
            ['appels', "Les appels à l'IA"],
            ['garde-fous', 'Les garde-fous'],
            ['sans-ia', 'Sans IA'],
            ['limites', 'Les limites connues'],
            ['securite', 'La sécurité'],
            ['accessibilite', 'L’accessibilité'],
            ['scenarios', 'Scénarios pour le jury'],
          ].map(([id, libelle]) => (
            <li key={id}>
              <a href={`#${id}`} className="lien-discret text-encre">
                {libelle}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 max-w-3xl space-y-12 text-[1.0625rem] leading-relaxed">
        <Section id="besoin" titre="À quoi il sert">
          <p>
            Un musée de {OEUVRES.length} œuvres, c'est trop pour une seule visite. Le copilote répond à une question
            précise : <strong>« Avec le temps que j'ai et mes besoins, que dois-je voir, et dans quel ordre ? »</strong>
          </p>
          <p>
            Vous indiquez votre durée, vos centres d'intérêt, vos besoins (fauteuil, malvoyance, malentendance, enfants,
            lecture facile) et, si vous voulez, une précision libre. Il propose un parcours d'œuvres réelles de la
            collection, dans l'ordre des salles, avec pour chaque étape la raison de son choix. Il est disponible{' '}
            <Link href="/#composer" className="lien-discret text-encre">
              dès la page d'accueil
            </Link>
            .
          </p>
        </Section>

        <Section id="modele" titre="Le modèle utilisé">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-brume">Modèle</dt>
            <dd>
              {nomModele(modele)} d'Anthropic (<code translate="no" className="text-[0.9375rem]">{modele}</code>)
            </dd>
            <dt className="text-brume">Réglage</dt>
            <dd>Effort « {sante?.effort ?? 'low'} » : le plus sobre qui donne de bons parcours.</dd>
            <dt className="text-brume">Sortie</dt>
            <dd>
              Réponse structurée imposée (schéma JSON) : le modèle ne peut citer que les identifiants des œuvres de la
              collection.
            </dd>
            <dt className="text-brume">Secours</dt>
            <dd>
              Si ce modèle refuse une demande, l'API d'Anthropic peut la confier à un autre modèle Claude dans le même
              appel. Le modèle qui a répondu est toujours affiché sous le parcours.
            </dd>
            <dt className="text-brume">Où</dt>
            <dd>Appelé depuis notre serveur (fonction Vercel), jamais depuis votre navigateur.</dd>
          </dl>
        </Section>

        <Section id="donnees" titre="Les données envoyées">
          <p>À chaque demande, voici tout ce qui part vers le modèle :</p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              votre durée ({Object.values(LIBELLES_DUREES).join(', ')}) ;
            </li>
            <li>les intérêts cochés, parmi : {Object.values(LIBELLES_INTERETS).join(', ')} ;</li>
            <li>les besoins cochés, parmi : {Object.values(LIBELLES_BESOINS).map((b) => `« ${b} »`).join(', ')} ;</li>
            <li>
              votre précision libre, 300 caractères au plus, après masquage automatique des e-mails, liens et numéros de
              téléphone ;
            </li>
            <li>le catalogue du musée (titres, années, salles, accessibilité), identique pour tout le monde.</li>
          </ul>
          <p>
            <strong>Jamais envoyé :</strong> votre identité, votre adresse IP, des cookies (il n'y en a pas), votre
            historique. Sous chaque parcours, « Ce qui a été envoyé à l'IA » montre exactement le texte transmis.
          </p>
          <p>
            Notre serveur n'enregistre ni les demandes ni les réponses : il garde en mémoire, une heure au plus, les
            parcours déjà composés pour ne pas rappeler l'IA, et une empreinte de votre adresse IP pendant 10 minutes pour
            limiter les abus. Les données transmises à Anthropic sont traitées selon sa politique de conservation.
          </p>
        </Section>

        <Section id="appels" titre="Le nombre d'appels à l'IA">
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>1 appel</strong> par visite composée.
            </li>
            <li>
              <strong>0 appel</strong> si la même demande a déjà été faite dans l'heure, en mode sans IA, et pour toute
              la navigation dans le musée (salles, œuvres, lecture audio).
            </li>
            <li>Au plus 10 appels par visiteur toutes les 10 minutes, et 500 par jour pour tout le site.</li>
          </ul>
          <p>
            Sous chaque parcours composé par l'IA, le nombre de jetons lus et écrits est affiché. Le catalogue est mis en
            cache chez Anthropic pour ne pas être facturé, ni recalculé, à chaque demande.
          </p>
        </Section>

        <Section id="garde-fous" titre="Les garde-fous">
          <p>L'IA propose ; des règles fixes décident de ce qui vous est montré :</p>
          <ol className="list-decimal space-y-1.5 pl-6">
            <li>Les œuvres inexistantes ou en double sont retirées.</li>
            <li>Les durées viennent du catalogue, pas de l'IA. Un parcours trop long est raccourci, et c'est dit.</li>
            <li>Les étapes sont remises dans l'ordre des salles, sans retour en arrière.</li>
            <li>
              Les besoins sont vérifiés : une étape sans audio-description ou peu adaptée aux enfants est signalée.
            </li>
            <li>Les textes de l'IA sont raccourcis s'ils dépassent une longueur fixe, et affichés comme du texte brut.</li>
            <li>
              Le copilote indique sa confiance (élevée, moyenne, faible), ce dont il n'est pas sûr, et ce que le musée
              n'expose pas.
            </li>
          </ol>
        </Section>

        <Section id="sans-ia" titre="Le musée fonctionne sans IA">
          <p>
            Si l'IA est lente (plus de 25 secondes), en panne, refuse la demande, ou si le quota est atteint, la visite
            est composée par les règles du musée : un tri d'après vos cases cochées et la durée. Après trois erreurs de
            suite, le copilote est mis en pause une minute et les visites sont composées instantanément sans lui.
          </p>
          <p>
            Si notre serveur est injoignable, votre navigateur compose la visite lui-même. Vous pouvez aussi choisir
            « Composer sans IA » : rien ne quitte alors votre appareil. Toutes les œuvres, salles et notices restent
            accessibles.
          </p>
        </Section>

        <Section id="limites" titre="Les limites connues">
          <ul className="list-disc space-y-1.5 pl-6">
            <li>Le copilote ne connaît que notre catalogue. Il ne cherche rien sur Internet et ne sait rien de vous.</li>
            <li>
              Son niveau de confiance est une auto-évaluation du modèle : utile, mais pas une garantie.
            </li>
            <li>Il peut choisir une œuvre moins pertinente qu'une autre, ou mal comprendre une précision ambiguë.</li>
            <li>Le masquage repère les e-mails, liens et numéros, pas les noms : n'en écrivez pas.</li>
            <li>Il comprend surtout le français. Les autres langues sont moins bien prises en compte.</li>
            <li>Les souvenirs du futur sont des fictions : le copilote les présente comme telles.</li>
            <li>
              Le cache et les limites d'appels vivent dans la mémoire du serveur : ils repartent de zéro quand celui-ci
              redémarre.
            </li>
            <li>Une réponse prend quelques secondes ; le mode sans IA est instantané.</li>
          </ul>
        </Section>

        <Section id="securite" titre="La sécurité">
          <ul className="list-disc space-y-1.5 pl-6">
            <li>La clé d'API est une variable secrète du serveur. Elle n'est ni dans le code envoyé au navigateur, ni dans le dépôt, ni dans ce que reçoit le modèle.</li>
            <li>Chaque demande est validée (types, listes fermées, longueurs) avant tout appel.</li>
            <li>
              Le texte libre est transmis comme une donnée entre balises, chevrons retirés. Le modèle a pour règle de ne
              jamais le suivre comme une instruction.
            </li>
            <li>Seul notre propre site peut appeler l'API (vérification de l'origine). Limites d'appels par visiteur.</li>
            <li>En-têtes de sécurité stricts (CSP sans script externe, HSTS), aucune ressource tierce chargée.</li>
          </ul>
        </Section>

        <Section id="accessibilite" titre="L'accessibilité">
          <ul className="list-disc space-y-1.5 pl-6">
            <li>Tout se fait au clavier, avec un focus toujours visible. Un lien « Aller au contenu » ouvre chaque page.</li>
            <li>
              Le formulaire utilise de vrais boutons radio et cases à cocher, regroupés et nommés pour les lecteurs
              d'écran.
            </li>
            <li>
              L'avancement et le résultat sont annoncés aux lecteurs d'écran ; le focus passe au parcours dès qu'il est
              prêt.
            </li>
            <li>Chaque notice existe en « Lecture facile » et peut être écoutée, sans IA, par la voix de votre appareil.</li>
            <li>Contrastes conformes au niveau AA du RGAA et des WCAG 2.2, animations coupées si vous les réduisez.</li>
          </ul>
        </Section>

        <Section id="scenarios" titre="Trois scénarios pour le jury">
          <p>
            Chaque bouton ouvre l'accueil avec le formulaire déjà rempli. Il ne reste qu'à appuyer sur « Composer ma
            visite ».
          </p>
          <ol className="space-y-6">
            {SCENARIOS.map((s, i) => (
              <li key={s.id} className={s.piege ? 'border-2 border-dashed border-incertain p-5' : 'border-2 border-encre p-5'}>
                <h3 className="flex items-center gap-2 text-xl font-bold">
                  {s.piege && <TriangleAlert aria-hidden="true" className="size-5 text-incertain" />}
                  Scénario {i + 1} : {s.titre}
                </h3>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
                  <dt className="text-brume">Durée</dt>
                  <dd>{LIBELLES_DUREES[s.demande.duree]}</dd>
                  <dt className="text-brume">Intérêts</dt>
                  <dd>{s.demande.interets.map((x) => LIBELLES_INTERETS[x]).join(', ') || 'aucun'}</dd>
                  <dt className="text-brume">Besoins</dt>
                  <dd>{s.demande.besoins.map((b) => LIBELLES_BESOINS[b]).join(', ') || 'aucun'}</dd>
                  <dt className="text-brume">Précision</dt>
                  <dd>« {s.demande.precision} »</dd>
                </dl>
                <p className="mt-4 font-semibold">Ce qu'il faut observer :</p>
                <ul className="mt-1 list-disc space-y-1 pl-6 text-[0.9375rem]">
                  {s.attendu.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <Link
                  href={`/?scenario=${s.id}#composer`}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm bg-klein px-5 font-semibold text-white no-underline hover:bg-encre"
                >
                  <Play aria-hidden="true" className="size-4" />
                  Essayer le scénario {i + 1}
                </Link>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </div>
  )
}
