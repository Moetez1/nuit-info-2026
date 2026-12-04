# Musée des réussites 2006-2046

Nuit de l'Info 2026, équipe **EPI_CyberStein**. Sujet national n° 1 : votre musée des réussites de l'Humanité.

**Site en ligne :** à compléter après le déploiement Vercel.

Un musée en ligne de 26 réussites humaines. De 2006 à 2026, 13 **faits vérifiés**, avec leurs sources. De 2027 à 2046, 13 **souvenirs du futur** : des fictions rapportées de 2046, présentées comme telles. Plus le souvenir est lointain, plus il pâlit.

## Le sujet
Les Nuitudiants ont été projetés en 2046, puis sont revenus en 2026 avec des souvenirs qui s'effacent. Ils ouvrent un musée pour toutes et tous. Nos choix :
- **Le temps est l'architecture du musée.** L'accueil est un couloir en 3D de quarante ans que l'on parcourt en faisant défiler la page. Trait plein jusqu'en 2026, pointillé ensuite.
- **5 salles** : le ciel ouvert, le corps réparé, la planète soignée, les savoirs partagés, les mains tendues.
- **De vraies images** : une photo sous licence libre par œuvre, et un emblème animé dessiné pour chacune.
- **Ouvert à tous** : version Lecture facile de chaque notice, lecture à voix haute, indications d'accès, navigation complète au clavier, bouton Pause pour les animations.

## Défi Copilote Responsable (École Polytechnique de Sousse)
Le copilote compose une visite qui tient dans votre temps et respecte vos besoins. Ce n'est pas un chatbot. Il utilise **Gemini 3.5 Flash-Lite** de Google, appelé **uniquement par notre serveur** (fonction Vercel `api/index.ts`).

| Exigence | Où la voir |
|---|---|
| Un copilote pour un **besoin précis**, présent sur l'**accueil** | Section Composer ma visite de l'accueil : durée, thèmes, besoins d'accès, un texte libre. Il choisit les œuvres, l'ordre des salles et dit pourquoi. |
| Il **signale ses incertitudes et ses limites** | Sous chaque parcours : jauge de confiance, bloc Ce dont le copilote n'est pas sûr, bloc Absent du musée. Les garde-fous ajoutent leurs propres avertissements. |
| **Aucune clé dans le navigateur** | La clé `GEMINI_API_KEY` vit dans `.env.local` en local et dans les secrets Vercel en production. Le navigateur n'appelle que `/api/parcours`. Sortie forcée par un schéma JSON qui n'accepte que les identifiants des 26 œuvres. CSP stricte. |
| **Mode dégradé** sans IA | Si l'IA est lente (20 s), en panne, refuse, si le quota est atteint ou si la clé manque, les règles du musée composent la visite (`src/lib/parcours/sans-ia.ts`). Sans serveur, le navigateur compose seul. Case Sans IA sous le bouton Composer ma visite. |
| **Accessible** au clavier et aux lecteurs d'écran | Vrais boutons radio et cases, `fieldset` et `legend`, annonces `aria-live`, focus posé sur le résultat, lien d'évitement, contrastes AA et plus. |
| Page **Comment marche notre copilote ?** | `/copilote` : modèle, données envoyées, nombre d'appels, garde-fous, mode sans IA, limites connues, sécurité, accessibilité, état du copilote en direct. |
| **3 requêtes de test** dont un **piège** | `/copilote#scenarios` : famille, visite accessible, requête piège (injection et objet absent). Chaque test remplit le formulaire en un clic. |

**Données envoyées à l'IA :** la durée, les thèmes, les besoins, le texte libre après masquage des e-mails, liens et numéros, et le catalogue du musée. Jamais de nom, d'adresse IP ou de cookie.
**Appels :** 1 appel par visite composée, 0 si la même demande a déjà été faite dans l'heure. 10 appels au plus par visiteur toutes les 10 minutes, 500 par jour pour le site. Après 3 erreurs de suite, l'IA est mise en pause une minute.
**Garde-fous :** œuvres inconnues ou en double retirées, durée ramenée au temps demandé, ordre des salles rétabli, besoins vérifiés, détecteur de détournement indépendant du modèle, typographie nettoyée.

### L'IA est testée
- `npm test` : 35 tests unitaires (garde-fous, mode sans IA, masquage, API avec un faux modèle).
- `npm run eval:ia` : 10 tests contre la vraie API Gemini. Les 3 tests du jury, des questions de connaissance (trou noir, CRISPR), faits réels seulement, envie de futur, objets absents du musée, masquage des données, demande en anglais. Chaque réponse est vérifiée : œuvres existantes, durée respectée, aucune clé dans la réponse, typographie propre.

## Crédits des images
Les 26 photos viennent de Wikimedia Commons, sous licence libre. Auteur, licence et lien sont affichés sous chaque grande image, et listés dans `src/data/photos.ts`. Import : `node scripts/photos.mjs liste.json` (refuse toute licence NC ou ND).

## Lancer le projet
```powershell
npm install
npm run dev
```
Le site tourne sur http://localhost:5173. Pour brancher l'IA en local, lancer `scripts/definir-cle.ps1` : la clé est demandée sans être affichée et rangée dans `.env.local`.

Autres commandes : `npm test`, `npm run eval:ia`, `npm run build`, `npm run preview`.

## Déployer
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deployer.ps1
```
Le script lance les tests et le build, connecte Vercel une fois, envoie la clé Gemini comme secret serveur sans l'afficher, puis publie en production.

## Stack
Vite, React 19, TypeScript, Tailwind CSS v4, wouter, three.js, Hono, `@google/genai`, Vitest. Polices Archivo et Newsreader hébergées sur le site. Aucun cookie, aucun traceur.

## Organisation du code
| Dossier | Rôle |
|---|---|
| `src/data/` | Les 26 œuvres, les salles, les scénarios du jury, les crédits photo |
| `src/lib/parcours/` | Prompt et schéma, garde-fous, mode sans IA, masquage |
| `server/`, `api/` | API du copilote : validation, quotas, cache, appel Gemini |
| `src/components/couloir/` | Couloir 3D (three.js) |
| `src/components/embleme/` | Les 26 emblèmes animés en canvas |
| `src/lib/couleurs.ts` | Palettes OKLCH des salles et des œuvres |
| `tests/`, `eval/` | Tests unitaires, tests de l'IA réelle |
| `docs/` | Sujet, brief du défi, direction artistique |
