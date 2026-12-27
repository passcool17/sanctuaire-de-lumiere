# Sanctuary of Light (Sanctuaire de Lumière)

**Play:** https://passcool17.github.io/sanctuaire-de-lumiere/

A warm 16-bit pixel-art Zelda-like intro adventure built with **Phaser 3**, inspired by *A Link to the Past* and a dignified Christian sanctuary theme. Gameplay comes first.

> **Status:** `v0.3.0` SNES 16-bit visual upgrade of the intro level. Not a finished game.

## Features
- **Warm 16-bit pixel art:** native `320×224` (`20×14` tiles of `16×16`), `pixelArt: true`, `antialias: false`, `roundPixels: true`, CSS `image-rendering: pixelated`, flickering additive torchlight and a hero lantern glow.
- **5 connected intro rooms:**
  1. **Sanctuary Courtyard** (*Parvis du Sanctuaire*) — fountain, Elder Thomas, breakable clay pots, temple stairs.
  2. **Hall of Torches** (*Vestibule des Torches*) — sandstone hall, wall torches, stone beetles, locked ornate north door.
  3. **Chamber of the Switch** (*Salle de la Dalle*) — shadow wisps, pushable stone block and floor switch that lights the braziers and opens the iron gate.
  4. **Vault of the Key** (*Caveau de la Clé*) — temple bats and a beetle guard the chest with the **Sanctuary Key & Ancient Scroll**.
  5. **The Sealed Nave** (*Nef Scellée*) — opened with the Sanctuary Key; clear the guardians and claim the **Lantern Relic**.
- **Bilingual (FR / EN):** strings live in `strings/en.json` and `strings/fr.json`. Default language is French, with a one-tap toggle.
- **Controls:** keyboard (arrows/WASD, Space/J/Z sword, E/K/X interact, M mute), gamepad, and a mobile layout for 412×915 portrait and 915×412 landscape using the shared touch-controls module.
- **SNES framing:** logical viewport `256×224` (16×14 tiles), camera follow bounded to the current room, `roundPixels` on.
- **Top HUD overlay:** sword/lantern slots, key and coin counters, `— VIE —` / `— LIFE —` hearts, drawn over the top of the playfield.
- **Big trees:** `assets/snes16/tree_big.png` (64×64) in the courtyard, trunk collision only, depth-sorted against the hero.
- **SNES camera-slide room transitions** (~300 ms) that lock input only during the slide and release it afterwards.
- **Procedural 16-bit Web Audio:** chiptune sound effects and a gentle loop, unlocked on the first gesture, with a mute button.

## Social preview
Open Graph and Twitter Card (`summary_large_image`) use `og-preview.png` (1200×630).

## Run locally
```bash
python3 -m http.server 8765 --directory /workspace/jeu-zelda-chretien
```

## Verification
```bash
node /workspace/jeu-zelda-chretien/tests/verify.cjs
node /workspace/jeu-zelda-chretien/tests/verify.cjs https://passcool17.github.io/sanctuaire-de-lumiere/
```

## License & attribution
- MIT License (see `LICENSE`).
- Started from a local clone of [devshareacademy/phaser-zelda-like-tutorial](https://github.com/devshareacademy/phaser-zelda-like-tutorial) (MIT License, Copyright (c) 2025 Dev Share Academy). The published repository is a new project, not a fork.
- Font: *Press Start 2P* (SIL Open Font License 1.1, `public/assets/fonts/Press_Start_2P/OFL.txt`).
- Engine: Phaser 3.90 (MIT, `vendor/PHASER-LICENSE.md`).
- SNES 16-bit tileset, hero, enemies, HUD icons and light halo in `assets/snes16/`, by Atelier assets · 2D & 3D, license CC0-1.0.
- Earlier spritesheets (`assets/sprites/*.png`) generated for this game by `tools/gen_sprites.py` and `tools/refine_sprites.py`.
