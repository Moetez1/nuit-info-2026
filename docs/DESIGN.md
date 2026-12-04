# Direction artistique v2 : la nuit au musée

## Idée
Le musée est visité la nuit, à la lampe. Un couloir de quarante ans, de 2006 à 2046, que l'on parcourt en faisant défiler la page. 2026, aujourd'hui, est la porte du milieu : avant, des archives vérifiées, en trait plein ; après, des souvenirs du futur, en pointillé, qui pâlissent avec les années.
Le design et le copilote disent la même chose : ce qui est sûr est net, ce qui est incertain est signalé.

## Couleurs de base
| Nom | Valeur | Rôle |
|---|---|---|
| Fond | `#0b1020` | Nuit, fond de toutes les pages |
| Surface | `#12182e`, `#1a2240` | Panneaux, billet de visite |
| Texte | `#eef0f6` | Texte principal (contraste 17:1) |
| Texte 2 | `#a3acc5` | Texte secondaire (contraste 8:1) |
| Accent lune | `#f5c85a` | Seul accent : boutons, focus, 2026, curseur du temps |
| Ligne, contrôle | `#2a3354`, `#6e7898` | Filets, bordures de champs |
| Incertain | `#f2a65a` | Doutes du copilote, toujours avec un mot |

## Couleurs des salles (OKLCH)
Chaque salle a une teinte, chaque œuvre une variante de cette teinte. Calcul dans `src/lib/couleurs.ts`.
- Teintes : ciel 280, corps 195, planète 150, savoirs 325, mains tendues 22. La zone 35 à 125 est évitée, réservée à l'accent lune.
- Règle de Schloss et Palmer (2011) : teintes voisines, clartés contrastées. Principale L 0,79 ; compagne L 0,63 à plus ou moins 32 degrés ; profonde L 0,30 ; texte relevé jusqu'à un contraste de 7:1 sur le fond.
- Dans une salle, chaque œuvre décale la teinte de 12 degrés au plus, dans l'ordre des années.

## Typographie
- **Archivo** variable, élargie et en graisse 800 pour les années et les titres.
- **Newsreader** variable pour les notices, 19 px, 65 caractères par ligne au plus.
- Pas de tiret long, pas de guillemets typographiques, pas de points de suspension, pas d'émoji, dans le site comme dans les réponses de l'IA (nettoyées par les garde-fous).

## Images
- Une vraie photo par œuvre, sous licence libre (domaine public, CC0, CC BY, CC BY-SA), venue de Wikimedia Commons, hébergée sur le site en WebP (640 et 1600 px). Crédit sous chaque grande image.
- Les photos sont teintées à la couleur de la salle. Les souvenirs du futur passent en bichromie : noir et blanc, puis couleur de la salle. Ce sont des images d'illustration, dites comme telles.
- Chaque œuvre a aussi un emblème animé dessiné en canvas, en boucle de 10 s, posé sur la photo. Dessin au trait, aplats, aucun halo flou.

## Mouvement
- Accueil : le couloir three.js avance au défilement. L'année affichée suit le défilement avec un lissage, sans saut en arrière.
- Les panneaux du couloir reçoivent leur photo quand la caméra approche.
- Bouton Entrer dans le couloir : un tunnel carré de cadres qui avancent vers le visiteur au survol et au focus.
- Un bouton Pause arrête toutes les animations (WCAG 2.2.2), et la préférence de réduction des animations est respectée.

## Navigation
- En-tête : une frise miniature de 2006 à 2046, un trait par œuvre dans sa couleur, et un curseur qui suit l'année du couloir ou de l'œuvre ouverte.
- Bouton Plan : un plan plein écran des cinq salles (dialogue natif, Échap pour fermer, focus rendu au bouton).

## Principes
1. Une seule audace par écran. Le reste est calme et aéré.
2. Le souvenir s'efface, jamais le texte : le texte reste net et contrasté partout.
3. Accessible d'abord : clavier, lecteurs d'écran, Lecture facile, lecture à voix haute.
4. Les mots expliquent : boutons qui disent ce qui va se passer, erreurs qui disent quoi faire, jamais de message technique.
