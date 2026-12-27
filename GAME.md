# Sanctuaire de Lumière · GAME.md

## Lien
https://passcool17.github.io/sanctuaire-de-lumiere/

## Concept
Jeu d'action-aventure 2D en pixel-art 16-bit chaleureux (inspiration *A Link to the Past* + sanctuaire chrétien digne, ludique et sans lourdeur). Tu incarnes un chevalier-pèlerin armé de l'**Épée de Vérité** et d'une **Lanterne**, parti récupérer la **Relique de Lumière** dans un temple de 5 salles reliées.

## Contrôles
- **Clavier :** Flèches ou WASD / ZQSD pour bouger · `Espace` / `J` / `Z` pour l'Épée · `E` / `K` / `X` pour Agir · `M` pour le son.
- **Tactile (Samsung Galaxy S20 FE — portrait 412×915 et paysage 915×412) :** pad virtuel partagé (haut = vers le haut de l'écran) + boutons **ÉPÉE** et **AGIR**. Mini-carte des 5 salles en portrait.
- **Manette :** stick gauche via le module `touch-controls`.

## État actuel (`v0.3.0` — prototype d'intro publié)
- Publié sur GitHub Pages : dépôt `passcool17/sanctuaire-de-lumiere` (nouveau dépôt, pas un fork).
- **Ce qui marche :**
  - 5 salles jouables de bout en bout, jusqu'à l'écran de victoire (temps, pots, ennemis, cœurs) et Rejouer.
  - Cadrage SNES `256×224` (16×14 tuiles), caméra qui suit le héros dans la salle.
  - HUD en haut du terrain : objets, clé, `— VIE —` et cœurs.
  - Grands arbres 64×64 (`tree_big.png`) dans le parvis, collision seulement sur le tronc.
  - Pixel-art 16-bit net, torches vacillantes, pots, dalle + bloc, coffre, porte verrouillée.
  - FR / EN (FR par défaut), audio Web Audio débloqué au premier geste, bouton muet.
  - Balises Open Graph + Twitter Card avec `og-preview.png` 1200×630.
- **Ce qui reste faible / non testé :**
  - Combat simple (pas de bouclier ni de coup chargé).
- Parvis : la barre horizontale du chemin de pierre est dans le tiers supérieur (rangées 4–5), croix droite, pas inversée.
  - Glissement de caméra SNES (~300 ms) entre les salles, ajouté en v0.3.0.
  - Pas testé sur le vrai Samsung Galaxy S20 FE ; audio non écouté à l'oreille.

## Ressources et licences
- Base clonée localement : `devshareacademy/phaser-zelda-like-tutorial` (MIT).
- Moteur : Phaser 3.90 (`vendor/phaser.min.js`, MIT).
- Pad tactile : `/workspace/shared/touch-controls/` copié dans `vendor/touch-controls/`.
- Pack SNES 16-bit `assets/snes16/` : Atelier assets · 2D & 3D, licence CC0-1.0 (tuiles, héros 5 colonnes, ennemis 4 directions, HUD, halo).
- Anciens sprites : `tools/gen_sprites.py`, `tools/refine_sprites.py`.
- Police : *Press Start 2P* (OFL 1.1).
- Audio : `js/audio.js` (Web Audio procédural).
- Aperçu social : `og-preview.png` (1200×630), généré par `tools/make_og.py`.

## Prochaines idées (après validation de Pascal)
1. Affiner le contraste du héros si besoin sur le tapis.
2. Bouclier et attaque tournoyante chargée.
3. Mini-boss et deuxième donjon.
4. Carte sur le Portail PassCool (APP, via Chef de cabinet).
