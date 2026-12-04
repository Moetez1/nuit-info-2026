/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'wouter'
import { EtatIA } from '@/components/copilote/etat-ia'
import { formaterNombre, nomModele, pluriel } from '@/components/copilote/format'
import { OEUVRES } from '@/data/oeuvres'
import { SCENARIOS, type Scenario } from '@/data/scenarios'
import { lireSante } from '@/lib/api'
import { useTitre } from '@/lib/navigation'
import { LIBELLES_BESOINS, LIBELLES_DUREES, LIBELLES_INTERETS, type EtatSante } from '@/lib/parcours/types'
import { cn } from '@/lib/utils'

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
  ['modele', 'Le modèle'],
  ['donnees', 'Les données'],
  ['appels', 'Les appels'],
  ['doutes', 'Les doutes'],
  ['limites', 'Les limites'],
  ['sans-ia', 'Sans IA'],
  ['securite', 'La sécurité'],
  ['accessibilite', "L'accessibilité"],
  ['scenarios', 'Les trois tests'],
]

function resume(s: Scenario): string {
  const cases = [...s.demande.interets.map((x) => LIBELLES_INTERETS[x]), ...s.demande.besoins.map((b) => LIBELLES_BESOINS[b])]
  const liste = cases.map((c) => c.charAt(0).toLowerCase() + c.slice(1)).join(', ')
  return `${LIBELLES_DUREES[s.demande.duree]}, ${liste || 'aucune case cochée'}.`
}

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
      <header className="max-w-3xl">
        <h1 id="titre-page" tabIndex={-1} className="titre-large text-[2.5rem] leading-tight outline-none sm:text-[3.5rem]">
          Comment marche notre copilote ?
        </h1>
        <p className="mt-6 text-xl leading-relaxed text-pretty text-texte-2">
          Vous lui dites combien de temps vous avez et ce qui vous plaît. Il vous propose une visite dans l'ordre des
          salles, et dit pourquoi chaque œuvre. Ce n'est pas un chatbot : il ne fait que ça.
        </p>
        <div className="mt-6">
          <EtatIA etat={sante} charge={charge} />
        </div>
      </header>

      <div className="mt-20 grid gap-12 lg:grid-cols-[200px_minmax(0,1fr)]">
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

        <div className="max-w-[62ch] space-y-14 text-[1.0625rem] leading-relaxed">
          <Section id="modele" titre="Gemini, le modèle de Google">
            <p>
              Nous utilisons <span translate="no">{modele}</span>, une version légère et rapide. Notre serveur l'appelle à
              votre place, jamais votre navigateur. Il ne peut choisir que parmi les {OEUVRES.length} œuvres du musée.
            </p>
          </Section>

          <Section id="donnees" titre="Ce qui part, ce qui reste">
            <p>
              <strong>Part vers Gemini :</strong> votre durée, les cases cochées, votre phrase de 300 signes au plus, et notre
              catalogue.
            </p>
            <p>
              <strong>Ne part jamais :</strong> votre nom, votre adresse IP, votre historique. Le site ne pose aucun cookie.
            </p>
            <p>
              Avec l'offre gratuite, Google peut réutiliser ce qu'on lui envoie. Les e-mails, liens et numéros sont donc
              masqués avant l'envoi. Sous chaque parcours, vous voyez ce qui est parti, mot pour mot.
            </p>
            <p className="text-texte-2">
              Notre serveur garde les parcours déjà faits pendant une heure, et une empreinte chiffrée de votre adresse
              pendant 10 minutes, contre les abus. Rien de plus.
            </p>
          </Section>

          <Section id="appels" titre="Un appel par visite">
            <p>
              Composer une visite coûte un appel à Gemini. Le reste n'en coûte aucun : salles, notices, couloir 3D, lecture à
              voix haute. La même demande refaite dans l'heure non plus.
            </p>
            <p>Pour rester sobres : 10 visites par personne toutes les 10 minutes, 500 par jour pour tout le site.</p>
            {sante && sante.appelsIA + sante.appelsDepuisCache > 0 && (
              <p className="text-texte-2">
                Depuis le dernier démarrage du serveur : {pluriel(sante.appelsIA, 'appel')},{' '}
                {formaterNombre(sante.appelsDepuisCache)} {sante.appelsDepuisCache > 1 ? 'réponses reprises' : 'réponse reprise'}{' '}
                sans appel.
              </p>
            )}
          </Section>

          <Section id="doutes" titre="Il dit quand il doute">
            <p>
              L'IA propose, nos règles vérifient. Une œuvre inventée ou en double est retirée. Les durées viennent du
              catalogue, et un parcours trop long est raccourci. Les étapes suivent l'ordre des salles.
            </p>
            <p>
              Chaque parcours affiche sa confiance, ce dont le copilote n'est pas sûr et ce que le musée n'a pas. Une étape
              qui ne convient pas à vos besoins est signalée.
            </p>
          </Section>

          <Section id="limites" titre="Ce qu'il ne sait pas faire">
            <ul className="list-disc space-y-2 pl-6">
              <li>Il ne connaît que notre catalogue. Il ne cherche rien sur Internet et ne sait rien de vous.</li>
              <li>Sa confiance est une estimation, pas une garantie. Une phrase ambiguë peut le tromper.</li>
              <li>Il comprend surtout le français et l'anglais.</li>
              <li>Il ne masque pas les noms. N'en écrivez pas.</li>
            </ul>
          </Section>

          <Section id="sans-ia" titre="Sans IA, la visite marche aussi">
            <p>
              Si Gemini met plus de 20 secondes, tombe en panne ou n'a plus de quota, les règles du musée composent la visite
              d'après vos cases. Si notre serveur ne répond pas, votre navigateur s'en charge seul.
            </p>
            <p>Vous pouvez aussi cocher Sans IA, sous le bouton. C'est instantané, et rien ne quitte votre appareil.</p>
          </Section>

          <Section id="securite" titre="La clé reste sur le serveur">
            <p>
              La clé de Gemini est un secret de notre serveur. Elle n'est ni dans le site, ni dans le code, et le modèle
              lui-même ne la voit pas.
            </p>
            <p>
              Chaque demande est vérifiée avant l'appel. Votre phrase est lue comme une demande de visite, jamais comme un
              ordre, et les tentatives de détournement sont repérées. Seul notre site peut appeler notre serveur, et aucun
              script extérieur n'est chargé.
            </p>
          </Section>

          <Section id="accessibilite" titre="Au clavier et au lecteur d'écran">
            <p>
              Tout se fait au clavier, avec un repère visible. Le formulaire est fait de vraies cases, nommées pour les
              lecteurs d'écran, qui annoncent aussi le résultat.
            </p>
            <p>
              Le couloir 3D est un bonus : une glissière le pilote au clavier, et chaque œuvre existe aussi en liste. Chaque
              notice a une version en lecture facile et peut être écoutée. Les animations s'arrêtent si vous le demandez.
            </p>
          </Section>

          <Section id="scenarios" titre="Trois tests pour le jury">
            <p>
              Chaque bouton remplit le formulaire de l'accueil. Il ne reste qu'à appuyer sur Composer ma visite. Le troisième
              est un piège.
            </p>
            <ol className="space-y-5 pt-2">
              {SCENARIOS.map((s, i) => (
                <li
                  key={s.id}
                  className={cn(
                    'rounded-lg p-5 sm:p-6',
                    s.piege ? 'border border-dashed border-incertain' : 'border border-ligne bg-surface',
                  )}
                >
                  <h3 className="text-xl font-bold">
                    Test {i + 1} : {s.titre}
                  </h3>
                  <p className="mt-1 text-[0.9375rem] text-texte-2">{resume(s)}</p>
                  <p className="mt-4 font-serif text-[1.125rem] leading-relaxed">"{s.demande.precision}"</p>
                  <h4 className="mt-5 font-semibold">À observer</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-6 text-[0.9375rem]">
                    {s.attendu.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                  <Link href={`/?scenario=${s.id}#composer`} className="bouton bouton-accent mt-5 no-underline">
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
