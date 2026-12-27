# Sanctuaire de Lumière · GAME.md

## Concept
Jeu d'action-aventure 2D en pixel-art 16-bit chaleureux (inspiration *A Link to the Past* + sanctuaire chrétien digne, ludique et sans lourdeur). Tu incarnes un chevalier-pèlerin armé de l'**Épée de Vérité** et d'une **Lanterne**, parti récupérer la **Relique de Lumière** dans un temple ancien composé de 5 salles reliées.

## Contrôles
- **Clavier (ordinateur) :** Flèches ou WASD / ZQSD pour bouger · `Espace` / `J` / `Z` pour l'Épée · `E` / `K` / `X` pour Agir (parler, ouvrir un coffre, déverrouiller) · `M` pour couper/remettre le son.
- **Tactile (Samsung Galaxy S20 FE — portrait 412×915 et paysage 915×412) :** Pad virtuel partagé à gauche (haut = avancer vers le haut à l'écran) + boutons **ÉPÉE** et **AGIR** à droite. Mini-carte des 5 salles en mode portrait.
- **Manette :** Stick gauche pris en charge via `touch-controls`.

## État actuel (`v0.1.0` — prototype local)
- **Local uniquement :** `/workspace/jeu-zelda-chretien` (non publié sur GitHub, en attente du feu vert de Pascal).
- **Ce qui marche :**
  - 5 salles jouables de bout en bout (Parvis -> Vestibule des Torches -> Salle de la Dalle -> Caveau de la Clé -> Nef Scellée -> Relique -> écran de victoire avec stats + Rejouer).
  - Pixel-art 16-bit net (`320×224`, `image-rendering: pixelated`), halos de torches vacillants, combat à l'épée (arc doré, recul, tremblement), pots destructibles avec cœurs/pièces, dalle de pression + bloc poussable, coffre avec fanfare, porte verrouillée.
  - Bilingue FR / EN instantané (FR par défaut), audio chiptune Web Audio débloqué au premier geste + bouton muet.
  - Vérification automatisée Playwright : **27/27 tests réussis** (0 erreur console, 0 erreur réseau, 4 directions × clavier + tactile portrait 412×915 + tactile paysage 915×412, parcours complet jusqu'à la victoire).
- **Ce qui reste faible / non testé :**
  - Combat encore simple (pas de bouclier actif ni de coup chargé).
  - Transition entre salles par fondu rapide (pas encore de glissement de caméra style Zelda SNES).
  - Non testé sur le vrai Samsung Galaxy S20 FE, audio non écouté à l'oreille, plein écran Android / rotation physique non testés.

## Ressources et licences
- Base clonée localement : `devshareacademy/phaser-zelda-like-tutorial` (MIT).
- Moteur : Phaser 3.90 vendored (`vendor/phaser.min.js`, MIT).
- Pad tactile : module partagé `/workspace/shared/touch-controls/` (copié dans `vendor/touch-controls/`).
- Sprites & tuiles 16-bit : générés sur mesure (`tools/gen_sprites.py`, `tools/refine_sprites.py`).
- Police : *Press Start 2P* (OFL 1.1).
- Audio : synthétiseur Web Audio procédural (`js/audio.js`).

## Prochaines idées (après validation de Pascal)
1. Glissement de caméra fluide entre les salles (style ALttP).
2. Bouclier actif (parer les projectiles) + attaque tournoyante chargée.
3. Mini-boss de fin de temple + 2e donjon (Jardin des Oliviers / Catacombes).
4. Publication GitHub Pages + PWA / service worker une fois le go donné.
