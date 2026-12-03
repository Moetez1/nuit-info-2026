# Direction artistique : Musée des réussites 2006–2046

## Le sujet, le public, la mission
- **Sujet :** un musée des réussites de l'Humanité entre 2006 et 2046. Les vingt premières années sont des **archives vérifiées**, les vingt suivantes des **souvenirs du futur** qui s'effacent.
- **Public :** tout le monde, enfants compris, avec ou sans handicap, et le jury de la Nuit.
- **Mission de la page :** donner envie d'explorer, et permettre de **composer sa visite** avec le copilote (exigence du défi : il doit être visible dès l'accueil).

## Idée directrice
**La frise est l'architecture du musée.** Le musée est un couloir de quarante ans. 2026 (« aujourd'hui ») est la ligne de partage : avant, le trait est plein et les cartels sont nets ; après, le trait devient pointillé et les cartels sont des souvenirs dont la netteté baisse avec les années.
Ce partage entre fait et souvenir est aussi le principe du copilote : il dit ce qu'il sait, et il dit ce dont il n'est pas sûr. Le design et l'IA racontent la même chose.

## Couleurs
| Nom | Hex | Rôle |
|---|---|---|
| Plâtre | `#EDEFF1` | Fond (mur de musée froid, pas crème) |
| Vitrine | `#FFFFFF` | Surfaces : panneau du copilote, cartels |
| Encre | `#161C2A` | Texte principal |
| Brume | `#566072` | Texte secondaire, souvenirs du futur (contraste ≥ 4.5:1 sur Plâtre) |
| Bleu Klein | `#002FA7` | Unique accent : liens, bouton principal, repère « aujourd'hui ». Clin d'œil à l'International Klein Blue des musées d'art moderne |
| Trait | `#C5CBD4` | Filets, bordures |
| Incertain | `#8A4B00` | Signal d'incertitude du copilote (texte, jamais seul : toujours accompagné d'un mot) |
| Erreur | `#B3261E` | Erreurs |

## Typographie
- **Archivo** (variable, axes largeur et graisse) : toute l'interface. En **expanded (wdth 125), graisse 800** pour les années, élément graphique principal de la frise.
- **Newsreader** (variable, taille optique) : les notices des œuvres (cartels), 19 px, interligne 1.6, 65 caractères max par ligne.
- Échelle : 14 / 16 / 19 / 24 / 30 / 40 / 56, années de la frise en `clamp(3.5rem, 13vw, 11rem)`.
- Pas de capitales pour les étiquettes, pas de mot isolé en italique ou en couleur dans les titres, pas de chasse fixe pour les petites données.

## Mise en page
```
┌───────────────────────────────────────────────────────────────┐
│ Musée des réussites              Salles  Frise  Le copilote    │
├───────────────────────────────────────────────────────────────┤
│ 2006 ━━━━━━━━━━━━━━━━━━ 2026 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ 2046          │ ← frise géante (seul élément audacieux)
│      archives vérifiées  aujourd'hui  souvenirs du futur       │
├──────────────────────────────┬────────────────────────────────┤
│ Titre + intro (gauche,       │ ┌ Composer ma visite ────────┐ │
│ 40 caractères max)           │ │ temps, intérêts, besoins,   │ │
│                              │ │ précision libre, bouton     │ │
│                              │ └─────────────────────────────┘ │
├──────────────────────────────┴────────────────────────────────┤
│ Plan du musée : 5 salles en enfilade (ordre de visite 1 → 5)    │
│ La frise : une ligne par œuvre, année à gauche, cartel à droite │
└───────────────────────────────────────────────────────────────┘
```
- Alignement à gauche partout, grille de 12 colonnes, largeur max 1200 px.
- Les numéros n'apparaissent que là où il y a une vraie séquence : l'ordre des salles le long du parcours, et les étapes d'une visite composée.
- Pas de grille de cartes arrondies identiques avec ombre : les œuvres sont des **cartels** (filet vertical à gauche, texte), comme sur un mur d'exposition.

## Principes
1. **Une seule audace :** la frise 2006–2046 et sa rupture en 2026. Tout le reste est calme.
2. **Le souvenir s'efface, jamais le texte :** le flou et les pointillés ne touchent que la décoration (pictogramme, filet). Le texte reste net et contrasté.
3. **Un seul mouvement automatique :** le tracé de la frise au chargement (désactivé si `prefers-reduced-motion`). Les autres animations répondent à une action.
4. **Accessible d'abord :** navigation clavier complète, focus visible en Bleu Klein, régions live pour le copilote, version « Lecture facile » et lecture audio de chaque notice.
5. **Les mots expliquent :** boutons à l'infinitif qui disent ce qui se passe (« Composer ma visite »), erreurs qui disent quoi faire.

## Revue du plan contre le brief
- Fond crème + accent terracotta ? Non : plâtre froid + bleu Klein, référence muséale assumée.
- Fond noir + accent acide ? Non : la nuit n'est évoquée que par la frise.
- Grille de cartes SaaS ? Remplacée par des cartels et un plan de salles en enfilade.
- Étiquettes en capitales, chasse fixe, flèches dans les boutons, méta-textes séparés par des points médians ? Exclus.
- Premier jet écarté : « fond bleu nuit + jaune lune » (charte de la Nuit de l'Info). Trop proche du défaut n° 2 et sans lien avec un musée.
