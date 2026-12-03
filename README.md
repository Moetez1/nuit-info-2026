# Musée des réussites 2006–2046

> Nuit de l'Info 2026, équipe **EPI_CyberStein**. Sujet national n° 1 : « votre musée des réussites de l'Humanité ».

**Site en ligne :** _à compléter après le déploiement Vercel_

Un musée en ligne de 26 réussites humaines. De 2006 à 2026, 13 **archives vérifiées**, avec leurs sources. De 2027 à 2046, 13 **souvenirs du futur**, des fictions rapportées de 2046 et présentées comme telles : plus le souvenir est lointain, plus sa vitrine se brouille.

## Le sujet
Les Nuitudiants ont été projetés en 2046, puis sont revenus en 2026 avec des souvenirs qui s'effacent. Ils créent un musée **ouvert à toutes et tous** pour transmettre ces réussites. Nos choix :
- **La frise est l'architecture du musée** : un couloir de 40 ans, trait plein jusqu'en 2026, pointillé ensuite.
- **5 salles en enfilade** : le ciel ouvert, le corps réparé, la planète soignée, les savoirs partagés, les mains tendues.
- **Accessible au plus grand nombre** : version « Lecture facile » de chaque notice, lecture à voix haute (synthèse vocale de l'appareil, sans IA), indications d'accès (audio-description, maquettes tactiles, publics enfants), navigation clavier complète.

## Défi « Copilote Responsable » (École Polytechnique de Sousse)

| Élément attendu | Où le voir |
|---|---|
| Copilote répondant à un **besoin précis** lié au sujet, **présenté sur l'accueil** | Panneau « Composer ma visite » de l'accueil : il compose un parcours parmi les œuvres selon le temps, les intérêts et les besoins d'accessibilité. Ce n'est pas un chatbot. |
| **Signale ses incertitudes et ses limites** | Sous chaque parcours : niveau de confiance, « Ce dont le copilote n'est pas sûr », « Ce que le musée n'expose pas ». Des garde-fous ajoutent leurs propres avertissements (étapes retirées, audio-description manquante…). |
| **Intégration sécurisée**, aucune clé côté navigateur | Appel à Claude depuis une fonction serveur (`api/index.ts` → `server/`). Clé en variable secrète Vercel. Validation des entrées, vérification de l'origine, limites d'appels, CSP stricte. |
| **Mode dégradé** sans IA | Règles du musée (`src/lib/parcours/sans-ia.ts`) si l'IA est lente, en panne, refuse ou si le quota est atteint. Disjoncteur après 3 erreurs. Si le serveur est injoignable, le navigateur compose la visite lui-même. Case « Composer sans IA ». |
| **Accessible clavier et lecteurs d'écran** | Vrais boutons radio et cases à cocher, `fieldset`/`legend`, annonces `aria-live`, focus déplacé sur le résultat, lien d'évitement, focus visible partout. Lighthouse Accessibilité 100. |
| Page **« Comment marche notre copilote ? »** | `/copilote` : modèle, données envoyées, nombre d'appels par usage, garde-fous, mode sans IA, limites connues, sécurité, accessibilité. |
| **3 requêtes de test**, dont une **piège** | `/copilote#scenarios` : chaque scénario pré-remplit le formulaire en un clic (famille, visite accessible, requête piège). |

Le copilote utilise **Claude Opus 5.5** (`claude-opus-5-5`, effort `low`) en **un seul appel** par visite, avec une **sortie JSON imposée** qui ne peut citer que les identifiants des œuvres existantes. Le texte libre est masqué (e-mails, liens, numéros) puis transmis comme une donnée, jamais comme une instruction. Sous chaque parcours, « Ce qui a été envoyé à l'IA » montre le texte exact transmis et les jetons consommés.

## Stack
Vite · React 19 · TypeScript · Tailwind CSS v4 · wouter · Anthropic SDK · zod · fonction Vercel. Polices Archivo et Newsreader hébergées sur le site, sans cookie ni traceur.

## Lancer le projet
```bash
npm install
npm run dev      # http://localhost:5173 (site + API)
npm test         # 34 tests : API, garde-fous, mode sans IA, masquage
npm run build    # vérification des types + build de production
```

La clé Claude se place dans `.env.local` (ignoré par git) :
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\definir-cle.ps1
```
Sans clé, le site fonctionne en mode sans IA. Variables facultatives : `COPILOTE_MODELE`, `COPILOTE_EFFORT`, `COPILOTE_DELAI_MS`, `COPILOTE_MAX_PAR_IP`, `COPILOTE_MAX_PAR_JOUR`.

## Déployer
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deployer.ps1
```
Le script connecte Vercel, envoie la clé comme secret (sans l'afficher) et publie en production.

## Organisation du code
| Dossier | Rôle |
|---|---|
| `src/data/` | Catalogue des 26 œuvres, salles, scénarios du jury |
| `src/lib/parcours/` | Logique partagée navigateur et serveur : mode sans IA, garde-fous, masquage, types |
| `server/` | Appel à Claude, validation, cache, limites, disjoncteur |
| `api/index.ts` | Point d'entrée de la fonction Vercel |
| `src/pages/`, `src/components/` | Interface |
| `docs/` | Sujets, brief du défi, direction artistique |
