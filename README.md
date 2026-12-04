# Musée des réussites 2006–2046

> Nuit de l'Info 2026, équipe **EPI_CyberStein**. Sujet national n° 1 : « votre musée des réussites de l'Humanité ».

**Site en ligne :** _à compléter après le déploiement Vercel_

Un musée en ligne de 26 réussites humaines. De 2006 à 2026, 13 **archives vérifiées**, avec leurs sources. De 2027 à 2046, 13 **souvenirs du futur**, des fictions rapportées de 2046 et présentées comme telles : plus le souvenir est lointain, plus sa vitrine se brouille.

## Le sujet
Les Nuitudiants ont été projetés en 2046, puis sont revenus en 2026 avec des souvenirs qui s'effacent. Ils créent un musée **ouvert à toutes et tous** pour transmettre ces réussites. Nos choix :
- **La frise est l'architecture du musée** : un couloir de 40 ans, trait plein jusqu'en 2026, pointillé ensuite.
- **5 salles en enfilade** : le ciel ouvert, le corps réparé, la planète soignée, les savoirs partagés, les mains tendues.
- **Accessible au plus grand nombre** : version « Lecture facile » de chaque notice, lecture à voix haute (synthèse vocale de l'appareil), indications d'accès (audio-description, maquettes tactiles, publics enfants), navigation clavier complète.

## Défi « Copilote Responsable » (École Polytechnique de Sousse)

Le copilote est une **IA libre qui tourne sur l'appareil du visiteur** : le modèle **Qwen3 1,7B** (Apache 2.0), exécuté dans le navigateur par **WebLLM** sur la carte graphique (WebGPU). Pas de serveur d'IA, **pas de clé d'API**, et **rien de ce que tape le visiteur ne quitte son appareil**.

| Élément attendu | Où le voir |
|---|---|
| Copilote répondant à un **besoin précis** lié au sujet, **présenté sur l'accueil** | Panneau « Composer ma visite » de l'accueil : il compose un parcours parmi les œuvres selon le temps, les intérêts et les besoins d'accessibilité. Ce n'est pas un chatbot. |
| **Signale ses incertitudes et ses limites** | Sous chaque parcours : niveau de confiance, « Ce dont le copilote n'est pas sûr », « Ce que le musée n'expose pas ». Des garde-fous ajoutent leurs propres avertissements (étapes retirées, audio-description manquante, tentative de détournement…). |
| **Intégration sécurisée**, aucune clé côté navigateur | Il n'existe **aucune clé** : le modèle tourne localement. Sortie contrainte par un schéma JSON (le modèle ne peut citer que des œuvres existantes), détecteur de détournement indépendant du modèle, CSP stricte. |
| **Mode dégradé** sans IA | Règles du musée (`src/lib/parcours/sans-ia.ts`) si WebGPU manque, si le modèle n'est pas téléchargé, trop lent (90 s) ou répond mal. Case « Composer sans IA ». Une fois téléchargé, le copilote marche même hors connexion. |
| **Accessible clavier et lecteurs d'écran** | Vrais boutons radio et cases à cocher, `fieldset`/`legend`, annonces `aria-live`, barre de progression du téléchargement, focus déplacé sur le résultat, lien d'évitement. Lighthouse Accessibilité 100. |
| Page **« Comment marche notre copilote ? »** | `/copilote` : modèle, données (aucune envoyée), nombre de calculs d'IA par usage, garde-fous, mode sans IA, limites connues, sécurité, accessibilité. |
| **3 requêtes de test**, dont une **piège** | `/copilote#scenarios` : chaque scénario pré-remplit le formulaire en un clic (famille, visite accessible, requête piège). |

**Sobriété :** le modèle n'est téléchargé qu'avec l'accord du visiteur (taille affichée), une seule fois, et peut être effacé (« Libérer 1 Go »). Une visite = 1 calcul local, 0 appel réseau ; une demande identique est servie de mémoire. Les jetons lus et écrits sont affichés sous chaque parcours.

## Stack
Vite · React 19 · TypeScript · Tailwind CSS v4 · wouter · WebLLM (Qwen3 1,7B, WebGPU). Site 100 % statique. Polices Archivo et Newsreader hébergées sur le site, sans cookie ni traceur.

## Lancer le projet
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests : garde-fous, mode sans IA, prompt, détecteur, copilote (modèle simulé)
npm run build    # vérification des types + build de production
npm run preview  # build servi avec les en-têtes de sécurité de production
```
Le copilote IA demande un navigateur avec WebGPU (Chrome ou Edge récents sur ordinateur). Sans lui, le site fonctionne en mode sans IA.

## Déployer
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deployer.ps1
```
Le script lance les tests et le build, connecte Vercel (une fois) et publie en production. Aucun secret à configurer.

## Organisation du code
| Dossier | Rôle |
|---|---|
| `src/data/` | Catalogue des 26 œuvres, salles, scénarios du jury |
| `src/lib/parcours/` | Prompt et schéma du modèle, garde-fous, mode sans IA, types |
| `src/lib/ia/` | Moteur WebLLM (Web Worker), orchestration d'une demande |
| `src/pages/`, `src/components/` | Interface |
| `tests/` | Tests unitaires (Vitest) |
| `docs/` | Sujets, brief du défi, direction artistique |
