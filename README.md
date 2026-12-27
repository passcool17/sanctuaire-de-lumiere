# Sanctuary of Light (Sanctuaire de Lumière)

A warm 16-bit pixel-art Zelda-like intro adventure built with **Phaser 3**, inspired by *A Link to the Past* and Christian sanctuary themes — dignified, joyful classic action-adventure gameplay first.

> **Status:** Local playable Intro Level prototype (`v0.1.0`) — not published to GitHub yet.

## Features
- **Warm 16-bit Pixel Art:** Native `320×224` resolution (`20×14` tiles of `16×16`), `pixelArt: true`, `antialias: false`, `roundPixels: true`, CSS `image-rendering: pixelated`, flickering additive torchlight & hero lantern glow.
- **5 Connected Intro Rooms:**
  1. **Sanctuary Courtyard** (*Parvis du Sanctuaire*) — sunlit courtyard, fountain, Elder Thomas NPC, breakable clay pots, temple steps.
  2. **Hall of Torches** (*Vestibule des Torches*) — sandstone catacomb, wall torches, stone beetles, locked ornate North door.
  3. **Chamber of the Switch** (*Salle de la Dalle*) — shadow wisps, pushable stone block & floor pressure switch that lights braziers and unseals the iron gate.
  4. **Vault of the Key** (*Caveau de la Clé*) — temple bats & beetle guarding the Treasure Chest containing the **Sanctuary Key & Ancient Scroll**.
  5. **The Sealed Nave** (*Nef Scellée*) — unlocked with the Sanctuary Key, clear the 3 temple guardians to unseal and claim the **Lantern Relic**.
- **Bilingual (FR / EN):** Built English-first (`strings/en.json`) and translated to Québec-friendly French (`strings/fr.json`), defaulting to French with an instant 1-tap toggle.
- **Desktop & Mobile Touch Controls:** Keyboard (Arrows/WASD, Space/J/Z Sword, E/K/X Interact, M Mute), Gamepad, and responsive mobile handheld layout (412×915 portrait & 915×412 landscape) powered by the shared `touch-controls` module.
- **Procedural 16-bit Web Audio:** Chiptune SFX (slash, pot shatter, enemy hit/defeat, switch chime, chest fanfare, door unlock, victory fanfare) and gentle background loop, unlocked on first gesture with mute toggle.

## Running Locally
```bash
python3 -m http.server 8765 --directory /workspace/jeu-zelda-chretien
```
Then open `http://127.0.0.1:8765/` in Chrome.

## Running Automated Verification
```bash
node /workspace/jeu-zelda-chretien/tests/verify.cjs
```

## License & Attribution
- MIT License (see `LICENSE`).
- Inspired by and cloned locally from [devshareacademy/phaser-zelda-like-tutorial](https://github.com/devshareacademy/phaser-zelda-like-tutorial) (MIT License, Copyright (c) 2025 Dev Share Academy).
- Font: *Press Start 2P* (SIL Open Font License 1.1, `public/assets/fonts/Press_Start_2P/OFL.txt`).
- Engine: Phaser 3.90 (MIT License, `vendor/PHASER-LICENSE.md`).
- Custom 16-bit pixel-art spritesheets (`assets/sprites/*.png`) generated procedurally via `tools/gen_sprites.py` & `tools/refine_sprites.py`.
