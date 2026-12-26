---
name: Coran audio
description: Un cadran et des touches de verre posés devant une photo de Médine.
colors:
  encre: "#14202e"
  encre-seconde: "#43536a"
  feuille: "#f7f9fbeb"
  verre-fume: "#1d232dcc"
  verre-fume-profond: "#141922"
  verre-cadran: "#252c38a6"
  sur-fume: "#ffffff"
  sur-fume-second: "#d3dae4"
  touche-haut: "#ffffff"
  touche-bas: "#d9e0e8"
  ambre: "#ffc861"
  ambre-fonce: "#a65a00"
  nuit-feuille: "#111b2ce0"
  nuit-encre: "#eef3fa"
  nuit-encre-seconde: "#b1bed0"
  nuit-touche-haut: "#5a6880"
  nuit-touche-bas: "#364258"
typography:
  cadran-arabe: { fontFamily: "Noto Kufi Arabic, Segoe UI, sans-serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1.5 }
  titre: { fontFamily: "Overpass, Segoe UI, sans-serif", fontSize: "1.5rem", fontWeight: 800, lineHeight: 1.15 }
  nom: { fontFamily: "Overpass, Segoe UI, sans-serif", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.2 }
  corps: { fontFamily: "Overpass, Segoe UI, sans-serif", fontSize: "1rem", fontWeight: 500, lineHeight: 1.35 }
rounded:
  rail: "4px"
  curseur: "12px"
  interieur: "16px"
  touche: "18px"
  ligne: "20px"
  plateau: "24px"
  feuille: "26px"
  lecteur: "30px"
spacing:
  gouttiere: "14px"
components:
  touche: { backgroundColor: "{colors.touche-bas}", textColor: "{colors.encre}", rounded: "{rounded.touche}", height: "52px" }
  touche-enfoncee: { backgroundColor: "{colors.verre-fume-profond}", textColor: "{colors.sur-fume}", rounded: "{rounded.touche}" }
  plateau: { backgroundColor: "{colors.verre-fume}", rounded: "{rounded.plateau}", padding: "6px" }
  cadran: { backgroundColor: "{colors.verre-cadran}", textColor: "{colors.sur-fume}", size: "280px" }
---

# Design System: Coran audio

## Overview
Des objets de verre posés devant une photo du propriétaire : la mosquée du Prophète à Médine, sous un ciel violet. Le thème sombre l'assombrit. Recadrée pour écarter les passants. Une photo de Coran et un paysage dessiné ont été écartés. Direction demandée par le propriétaire, d'après la référence « Navigation Tabs v21 » de CodeXr UI, réinterprétée sans en reprendre le code.

## Colors
Le verre fumé porte les commandes. L'ambre indique la progression et la lecture ; sur la feuille claire, il devient ambre foncé pour rester lisible. Tout ce qui est actif est sombre et enfoncé.

## Typography
Overpass pour le français, Noto Kufi Arabic pour l'arabe, de droite à gauche. Chiffres à largeur fixe. Aucun texte sous 1rem.

## Layout
En-tête sur une seule ligne : titre court avec les deux récitateurs en légende dessous, puis trois icônes : à propos, thème (lune ou soleil, selon le thème vers lequel on passe) et partage. Le thème suit le téléphone tant que l'utilisateur n'en choisit pas un autre. Titre et recherche restent fixes en haut ; un verre fumé apparaît derrière eux dès que la page défile. Téléphone : recherche, cadran, onglets, liste, et lecteur flottant en bas. À partir de 960 px, le cadran reste fixe à gauche. Tant que le cadran est visible, le lecteur ne répète pas le nom de la sourate. Une recherche sur téléphone masque le cadran.

## Elevation & Depth
Reflet clair en haut, ombre courte dessous. Une touche levée porte une ombre ; enfoncée, son ombre passe à l'intérieur. Le flou est réservé au cadran, aux onglets et au lecteur. La liste est une feuille translucide sans flou, pour rester fluide.

## Shapes
Coins généreux, du plateau (24 px) à la touche (18 px). Le cadran et sa lentille sont ronds.

## Components
- **Onglets :** version fine, 36 px visibles et 48 px à toucher.
- **Lecteur :** compact, environ 100 px : barre de progression de 36 px (environ 45 px à toucher) et touches de 48 px. Téléphone couché : une seule ligne, toujours fixe en bas.
- **Touche :** s'enfonce au toucher et remonte avec un léger rebond. Onglet choisi et lecture en cours : elle reste enfoncée.
- **Cadran :** arc ambre pour la progression, lentille à tirer pour avancer, centre pour lire ou mettre en pause. Le curseur du lecteur offre la même action au clavier. Les graduations tournent pendant le chargement.
- **Partage :** icône seule dans l'en-tête, comme sur timerClickCounter ; elle ouvre une fenêtre opaque avec QR code, Envoyer, Copier, Installer (si possible), Fermer. QR sur fond blanc (`assets/qr.svg`), dans les deux thèmes.
- **Ligne active :** même creux sombre qu'une touche enfoncée.
- **Icône :** livre ouvert (texte à gauche, son à droite) dans le cadran, arc ambre et perle, sur le ciel violet. Source : `favicon.svg` ; PNG dans `assets/`.

## Do's and Don'ts
- À faire : cibles de 48 px au moins, texte de lecture sur la feuille ou le verre fumé.
- À éviter : flou sur la liste, silhouettes de mosquées dessinées, dorures, touches enfoncées sans état actif.
