import { createMoveInput, screenRelative2D } from '../vendor/touch-controls/touch-controls.js';
import { RetroAudio } from './audio.js';
import { buildRooms, SOLID_TILES, TILE_SIZE, ROOM_COLS, ROOM_ROWS, ROOM_W, ROOM_H } from './rooms.js';

const VERSION = '0.3.0';
const VIEW_W = 256; // SNES 256x224 framing: 16x14 tiles
const VIEW_H = 224;
const SNES = 'assets/snes16';
const HERO_COLS = 5; // Idle, Walk1, Walk2, SwordSwing, Hurt
const DIR_ROW = { DOWN: 0, UP: 1, LEFT: 2, RIGHT: 3 };
const SLIDE_MS = 300;
const HERO_SPEED = 84;
const MAX_HP = 10; // 5 hearts (2 HP per heart)

const STRINGS = { en: null, fr: null };
let currentLang = 'fr';
try {
  const saved = localStorage.getItem('sol.lang');
  if (saved === 'en' || saved === 'fr') currentLang = saved;
} catch (_) {}

function t(key) {
  const dict = STRINGS[currentLang] || STRINGS.en || {};
  return dict[key] ?? key;
}
function tRoom(roomKey) {
  const dict = STRINGS[currentLang] || STRINGS.en || {};
  return (dict.rooms && dict.rooms[roomKey]) || roomKey;
}

const audio = new RetroAudio();
let moveInput = null;
let phaserGame = null;
let activeScene = null;
let hasBigTree = false;

const dom = {
  titleOverlay: document.getElementById('title-overlay'),
  endOverlay: document.getElementById('end-overlay'),
  dialogBox: document.getElementById('dialog-box'),
  dialogSpeaker: document.getElementById('dialog-speaker'),
  dialogText: document.getElementById('dialog-text'),
  toastBanner: document.getElementById('toast-banner'),
  roomLabel: document.getElementById('hud-room'),
  keyPill: document.getElementById('hud-key'),
  coinVal: document.getElementById('hud-coins'),
  heartsBar: document.getElementById('hud-hearts'),
  langBtn: document.getElementById('btn-lang'),
  titleLangBtn: document.getElementById('title-lang'),
  muteBtn: document.getElementById('btn-mute'),
  fsBtn: document.getElementById('btn-fs'),
  playBtn: document.getElementById('btn-play'),
  replayBtn: document.getElementById('btn-replay'),
  btnAttack: document.getElementById('btn-attack'),
  btnInteract: document.getElementById('btn-interact'),
  joyEl: document.getElementById('joyL'),
  controlsHint: document.getElementById('controls-hint'),
};

function updateStaticUIText() {
  document.title = t('gameTitle');
  document.getElementById('title-main').textContent = t('gameTitle');
  document.getElementById('title-sub').textContent = t('gameSubtitle');
  dom.playBtn.textContent = t('playBtn');
  document.getElementById('title-hint').textContent = t('continueHint');
  dom.langBtn.textContent = t('langBtn');
  dom.titleLangBtn.textContent = currentLang === 'fr' ? 'English' : 'Français';
  dom.muteBtn.textContent = audio.muted ? t('muteOn') : t('muteOff');
  dom.fsBtn.textContent = t('fullscreen');
  dom.btnAttack.querySelector('.act-lbl').textContent = t('btnAttack');
  dom.btnInteract.querySelector('.act-lbl').textContent = t('btnInteract');
  dom.keyPill.querySelector('.key-lbl').textContent = t('hudKey');
  const lifeLbl = document.getElementById('hud-life-lbl');
  if (lifeLbl) lifeLbl.textContent = t('hudLife');
  const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 920;
  dom.controlsHint.textContent = isTouch ? t('controlsMobile') : t('controlsDesktop');
  if (activeScene) {
    dom.roomLabel.textContent = tRoom(activeScene.roomKey);
    if (activeScene.gameState === 'victory' || activeScene.gameState === 'gameover') {
      activeScene.renderEndOverlay();
    }
  }
}

function toggleLang() {
  currentLang = currentLang === 'fr' ? 'en' : 'fr';
  try { localStorage.setItem('sol.lang', currentLang); } catch (_) {}
  updateStaticUIText();
}

function showToast(msg, ms = 2600) {
  dom.toastBanner.textContent = msg;
  dom.toastBanner.classList.add('visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => dom.toastBanner.classList.remove('visible'), ms);
}

class AdventureScene extends Phaser.Scene {
  constructor() {
    super('AdventureScene');
  }

  preload() {
    this.load.spritesheet('tiles', SNES + '/tiles.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('hero', SNES + '/hero.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('slash', SNES + '/slash.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('elder', SNES + '/npc_elder.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('beetle', SNES + '/enemy_beetle.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('wisp', SNES + '/enemy_wisp.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('bat', SNES + '/enemy_bat.png', { frameWidth: 24, frameHeight: 24 });
    this.load.image('halo', SNES + '/light_halo.png');
    if (hasBigTree) this.load.image('tree_big', SNES + '/tree_big.png');
  }

  create() {
    activeScene = this;
    this.createAnims();
    this.initGameState();
    this.setupKeyboard();
    this.loadRoom('0,1', 160, 152, true);
    this.renderHud();

    window.__zelda = {
      version: VERSION,
      getSnapshot: () => ({
        state: this.gameState,
        version: VERSION,
        transitioning: !!this.transitionLock,
        camera: {
          zoom: this.cameras.main.zoom,
          scrollX: Math.round(this.cameras.main.scrollX * 10) / 10,
          scrollY: Math.round(this.cameras.main.scrollY * 10) / 10,
          viewW: this.scale.width,
          viewH: this.scale.height,
          tilesWide: Math.round((this.scale.width / this.cameras.main.zoom / 16) * 10) / 10,
          tilesTall: Math.round((this.scale.height / this.cameras.main.zoom / 16) * 10) / 10,
          following: !!this.cameras.main._follow,
          bigTree: this.textures.exists('tree_big'),
          bigTreeSource: hasBigTree ? 'assets/snes16/tree_big.png' : 'fallback',
        },
        slides: this.slideDoneCount || 0,
        lang: currentLang,
        muted: audio.muted,
        audioUnlocked: audio.unlocked,
        roomKey: this.roomKey,
        player: {
          x: Math.round(this.hero.x * 10) / 10,
          y: Math.round(this.hero.y * 10) / 10,
          hp: this.hp,
          maxHp: MAX_HP,
          facing: this.facing,
          hasKey: this.hasKey,
          coins: this.coins,
        },
        flags: { ...this.flags },
        stats: {
          potsBroken: this.stats.potsBroken,
          enemiesDefeated: this.stats.enemiesDefeated,
          elapsedMs: this.startTime ? Date.now() - this.startTime : 0,
        },
        enemiesAlive: this.enemies.filter(e => e.active).length,
        enemies: this.enemies.filter(e => e.active).map(e => ({ x: Math.round(e.x), y: Math.round(e.y), hp: e.getData('hp') })),
        potsIntact: this.pots.filter(p => !p.broken).length,
        dialogOpen: this.dialogQueue.length > 0,
      }),
      triggerAttack: () => this.doAttack(),
      triggerInteract: () => this.doInteract(),
    };
  }

  createAnims() {
    const dirs = ['DOWN', 'UP', 'LEFT', 'RIGHT'];
    dirs.forEach((d, r) => {
      const b = r * HERO_COLS;
      if (!this.anims.exists('hero-walk-' + d)) {
        this.anims.create({
          key: 'hero-walk-' + d,
          frames: [b + 1, b + 0, b + 2, b + 0].map(f => ({ key: 'hero', frame: f })),
          frameRate: 9,
          repeat: -1,
        });
      }
    });
    for (const type of ['beetle', 'wisp', 'bat']) {
      dirs.forEach((d, r) => {
        const b = r * 5;
        const key = type + '-walk-' + d;
        if (!this.anims.exists(key)) {
          this.anims.create({
            key,
            frames: [b, b + 1, b + 2, b + 1].map(f => ({ key: type, frame: f })),
            frameRate: type === 'bat' ? 10 : 6,
            repeat: -1,
          });
        }
      });
    }
    if (!this.anims.exists('slash-arc')) {
      this.anims.create({ key: 'slash-arc', frames: this.anims.generateFrameNumbers('slash', { start: 0, end: 3 }), frameRate: 24, repeat: 0 });
    }
    if (!this.anims.exists('torch-burn')) {
      this.anims.create({ key: 'torch-burn', frames: [39, 40, 41, 78].map(f => ({ key: 'tiles', frame: f })), frameRate: 8, repeat: -1 });
    }
    if (!this.anims.exists('brazier-burn')) {
      this.anims.create({ key: 'brazier-burn', frames: [{ key: 'tiles', frame: 43 }, { key: 'tiles', frame: 44 }], frameRate: 6, repeat: -1 });
    }
    if (!this.anims.exists('relic-pulse')) {
      this.anims.create({ key: 'relic-pulse', frames: [49, 50, 79, 50].map(f => ({ key: 'tiles', frame: f })), frameRate: 5, repeat: -1 });
    }
    if (!this.anims.exists('elder-idle')) {
      this.anims.create({ key: 'elder-idle', frames: [{ key: 'elder', frame: 0 }, { key: 'elder', frame: 2 }], frameRate: 2, repeat: -1 });
    }

  }

  initGameState() {
    this.clearRoomObjects();
    this.rooms = buildRooms();
    this.gameState = 'title';
    this.hp = MAX_HP;
    this.coins = 0;
    this.hasKey = false;
    this.facing = 'DOWN';
    this.invulnUntil = 0;
    this.attackUntil = 0;
    this.attackCooldown = 0;
    this.transitionLock = false;
    this.dialogQueue = [];
    this.brokenPots = new Set();
    this.defeatedEnemies = new Set();
    this.flags = {
      switchPressed: false,
      doorUnlocked: false,
      chestOpened: false,
      relicUnsealed: false,
      victory: false,
    };
    this.stats = { potsBroken: 0, enemiesDefeated: 0 };
    this.startTime = 0;
    this.finishTime = 0;
    document.querySelectorAll('.mm-cell').forEach(el => {
      el.classList.remove('visited', 'active');
    });
  }

  startNewGame() {
    audio.unlock();
    this.initGameState();
    this.gameState = 'playing';
    this.startTime = Date.now();
    dom.titleOverlay.classList.add('hidden');
    dom.endOverlay.classList.add('hidden');
    dom.dialogBox.classList.add('hidden');
    this.loadRoom('0,1', 160, 152, true);
    audio.startBgm('courtyard');
    this.renderHud();
  }

  setupKeyboard() {
    this.input.keyboard.on('keydown', (ev) => {
      audio.unlock();
      if (ev.code === 'KeyM') {
        audio.toggleMute();
        updateStaticUIText();
        return;
      }
      if (this.gameState === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') this.startNewGame();
        return;
      }
      if (this.gameState === 'victory' || this.gameState === 'gameover') {
        if (ev.code === 'Space' || ev.code === 'Enter') this.startNewGame();
        return;
      }
      if (this.gameState === 'dialog') {
        if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'KeyE' || ev.code === 'KeyK' || ev.code === 'KeyJ') {
          this.advanceDialog();
        }
        return;
      }
      if (this.gameState === 'playing') {
        if (ev.code === 'Space' || ev.code === 'KeyJ' || ev.code === 'KeyZ') {
          ev.preventDefault();
          this.doAttack();
        } else if (ev.code === 'KeyE' || ev.code === 'KeyK' || ev.code === 'KeyX' || ev.code === 'Enter') {
          ev.preventDefault();
          this.doInteract();
        }
      }
    });
  }

  clearRoomObjects() {
    if (this.heroColliders) {
      for (const c of this.heroColliders) {
        if (c && c.destroy) c.destroy();
      }
    }
    this.heroColliders = [];
    if (this.roomLayerGroup && this.roomLayerGroup.scene) {
      this.roomLayerGroup.destroy(true);
    }
    if (this.wallGroup && this.wallGroup.scene) {
      this.wallGroup.destroy(true);
    }
    this.roomLayerGroup = this.add.group();
    this.wallGroup = this.physics.add.staticGroup();
    this.halos = [];
    this.pots = [];
    this.enemies = [];
    this.pickups = [];
    this.pushBlock = null;
    this.floorSwitchSprite = null;
    this.chestSprite = null;
    this.relicSprite = null;
    this.elderSprite = null;
    this.brazierSprites = [];
    if (this.ambientOverlay) { this.ambientOverlay.destroy(); this.ambientOverlay = null; }
    if (this.promptText) { this.promptText.destroy(); this.promptText = null; }
  }

  loadRoom(roomKey, spawnX, spawnY, instant = false) {
    this.roomKey = roomKey;
    const room = this.rooms[roomKey];
    if (!room) return;

    this.clearRoomObjects();

    if (this.gameState === 'playing') {
      const targetBgm = room.theme === 'courtyard' ? 'courtyard' : 'temple';
      if (audio.bgmMode !== targetBgm) audio.startBgm(targetBgm);
    }

    const grid = room.grid.map(row => [...row]);
    if (room.lockedDoor && this.flags.doorUnlocked) {
      for (const c of room.lockedDoor.cols) grid[room.lockedDoor.row][c] = 24;
    }
    if (room.barredGate && this.flags.switchPressed) {
      for (const c of room.barredGate.cols) grid[room.barredGate.row][c] = 26;
    }

    for (let r = 0; r < ROOM_ROWS; r++) {
      for (let c = 0; c < ROOM_COLS; c++) {
        const idx = grid[r][c];
        const x = c * TILE_SIZE + 8;
        const y = r * TILE_SIZE + 8;
        const spr = this.add.image(x, y, 'tiles', idx).setDepth(1);
        this.roomLayerGroup.add(spr);
        if (SOLID_TILES.has(idx)) {
          const wall = this.wallGroup.create(x, y, 'tiles', idx).setVisible(false);
          wall.refreshBody();
        }
      }
    }

    if (room.trees) {
      this.ensureBigTreeTexture();
      for (const tr of room.trees) {
        // 64x64 (4x4 tiles). tr.col/tr.row is the top-left tile of the big tree.
        const left = tr.col * TILE_SIZE;
        const top = tr.row * TILE_SIZE;
        const cx = left + 32;
        const baseY = top + 64;
        const tree = this.add.image(cx, baseY, 'tree_big').setOrigin(0.5, 1).setDepth(baseY);
        this.roomLayerGroup.add(tree);
        // Manifest footprint: trunk/roots at (24,50) 16x12 inside the 64x64 sprite.
        const col = this.wallGroup.create(left + 32, top + 56, 'tiles', 59).setVisible(false);
        col.body.setSize(16, 12);
        col.refreshBody();
      }
    }

    if (room.monuments) {
      for (const m of room.monuments) {
        const mx = m.col * TILE_SIZE + 8;
        const my = m.row * TILE_SIZE + 8;
        const top = this.add.image(mx, my - 16, 'tiles', 61).setDepth(12);
        const base = this.add.image(mx, my, 'tiles', 62).setDepth(4);
        this.roomLayerGroup.addMultiple([top, base]);
        const col = this.wallGroup.create(mx, my, 'tiles', 62).setVisible(false);
        col.refreshBody();
      }
    }

    if (room.torches) {
      for (const tc of room.torches) {
        const tx = tc.col * TILE_SIZE + 8;
        const ty = tc.row * TILE_SIZE + 8;
        const spr = this.add.sprite(tx, ty, 'tiles', 39).setDepth(5);
        spr.play('torch-burn');
        this.roomLayerGroup.add(spr);
        const halo = this.add.image(tx, ty, 'halo').setDepth(25).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setScale(1.1);
        this.roomLayerGroup.add(halo);
        this.halos.push({ spr: halo, baseScale: 1.1, baseAlpha: 0.55, phase: Math.random() * 6.28 });
      }
    }

    if (room.braziers) {
      for (const bz of room.braziers) {
        const bx = bz.col * TILE_SIZE + 8;
        const by = bz.row * TILE_SIZE + 8;
        const lit = bz.alwaysLit || this.flags.switchPressed;
        const spr = this.add.sprite(bx, by, 'tiles', lit ? 43 : 42).setDepth(5);
        if (lit) spr.play('brazier-burn');
        this.roomLayerGroup.add(spr);
        const col = this.wallGroup.create(bx, by, 'tiles', 42).setVisible(false);
        col.refreshBody();
        const halo = this.add.image(bx, by - 2, 'halo').setDepth(25).setBlendMode(Phaser.BlendModes.ADD).setAlpha(lit ? 0.65 : 0).setScale(1.25);
        this.roomLayerGroup.add(halo);
        this.halos.push({ spr: halo, baseScale: 1.25, baseAlpha: lit ? 0.65 : 0, phase: Math.random() * 6.28, brazierHalo: true });
        this.brazierSprites.push({ spr, halo });
      }
    }

    if (room.floorSwitch) {
      const sx = room.floorSwitch.col * TILE_SIZE + 8;
      const sy = room.floorSwitch.row * TILE_SIZE + 8;
      this.floorSwitchSprite = this.add.image(sx, sy, 'tiles', this.flags.switchPressed ? 35 : 34).setDepth(2);
      this.roomLayerGroup.add(this.floorSwitchSprite);
    }

    if (room.pushBlock) {
      const bx = (this.flags.switchPressed ? room.floorSwitch.col : room.pushBlock.col) * TILE_SIZE + 8;
      const by = (this.flags.switchPressed ? room.floorSwitch.row : room.pushBlock.row) * TILE_SIZE + 8;
      this.pushBlock = this.physics.add.sprite(bx, by, 'tiles', 36).setDepth(6);
      this.pushBlock.body.setImmovable(false);
      this.pushBlock.body.setDrag(500, 500);
      this.pushBlock.body.setSize(14, 14);
      this.roomLayerGroup.add(this.pushBlock);
      this.physics.add.collider(this.pushBlock, this.wallGroup);
    }

    if (room.elder) {
      const ex = room.elder.col * TILE_SIZE + 8;
      const ey = room.elder.row * TILE_SIZE + 6;
      this.elderSprite = this.add.sprite(ex, ey, 'elder', 0).setDepth(8);
      this.elderSprite.play('elder-idle');
      this.roomLayerGroup.add(this.elderSprite);
      const col = this.wallGroup.create(ex, ey + 4, 'tiles', 30).setVisible(false);
      col.body.setSize(14, 12);
      col.refreshBody();
    }

    if (room.chest) {
      const cx = room.chest.col * TILE_SIZE + 8;
      const cy = room.chest.row * TILE_SIZE + 8;
      this.chestSprite = this.add.image(cx, cy, 'tiles', this.flags.chestOpened ? 38 : 37).setDepth(6);
      this.roomLayerGroup.add(this.chestSprite);
      const col = this.wallGroup.create(cx, cy, 'tiles', 37).setVisible(false);
      col.refreshBody();
      if (!this.flags.chestOpened) {
        const halo = this.add.image(cx, cy, 'halo').setDepth(25).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.35).setScale(0.9);
        this.roomLayerGroup.add(halo);
        this.halos.push({ spr: halo, baseScale: 0.9, baseAlpha: 0.35, phase: 0 });
      }
    }

    if (room.relic) {
      const rx = room.relic.col * TILE_SIZE + 8;
      const ry = room.relic.row * TILE_SIZE + 6;
      this.relicSprite = this.add.sprite(rx, ry, 'tiles', 49).setDepth(10);
      this.relicSprite.play('relic-pulse');
      this.roomLayerGroup.add(this.relicSprite);
      const halo = this.add.image(rx, ry, 'halo').setDepth(25).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.75).setScale(1.5);
      this.roomLayerGroup.add(halo);
      this.halos.push({ spr: halo, baseScale: 1.5, baseAlpha: 0.75, phase: 1.2 });
    }

    if (room.pots) {
      for (const p of room.pots) {
        const px = p.col * TILE_SIZE + 8;
        const py = p.row * TILE_SIZE + 8;
        const broken = this.brokenPots.has(p.id);
        const spr = this.add.image(px, py, 'tiles', broken ? 33 : 32).setDepth(broken ? 2 : 6);
        this.roomLayerGroup.add(spr);
        let collider = null;
        if (!broken) {
          collider = this.wallGroup.create(px, py, 'tiles', 32).setVisible(false);
          collider.body.setSize(12, 12);
          collider.refreshBody();
        }
        this.pots.push({ ...p, x: px, y: py, spr, collider, broken });
      }
    }

    if (room.enemies) {
      for (const en of room.enemies) {
        if (this.defeatedEnemies.has(en.id)) continue;
        const ex = en.col * TILE_SIZE + 8;
        const ey = en.row * TILE_SIZE + 8;
        const spr = this.physics.add.sprite(ex, ey, en.type, 0).setDepth(9);
        spr.body.setSize(12, 12);
        spr.body.setOffset(6, 7);
        spr.setData('dir', 'DOWN');
        spr.play(en.type + '-walk-DOWN');
        spr.setData('id', en.id);
        spr.setData('type', en.type);
        spr.setData('hp', en.type === 'bat' ? 1 : 2);
        spr.setData('speed', en.type === 'bat' ? 46 : (en.type === 'wisp' ? 36 : 32));
        spr.setData('aiTimer', Math.random() * 1200);
        spr.setData('vx', 0);
        spr.setData('vy', 0);
        spr.setData('hurtUntil', 0);
        this.roomLayerGroup.add(spr);
        this.physics.add.collider(spr, this.wallGroup);
        this.enemies.push(spr);
      }
    }

    if (roomKey === '0,-1' && this.enemies.length === 0) {
      this.flags.relicUnsealed = true;
    }

    if (!this.hero) {
      this.hero = this.physics.add.sprite(spawnX, spawnY, 'hero', 0).setDepth(10);
      this.heroOutline = [];
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const o = this.add.sprite(spawnX + ox, spawnY + oy, 'hero', 0).setDepth(9.5).setTintFill(0x140c08).setAlpha(0.85);
        this.heroOutline.push({ spr: o, ox, oy });
      }
      this.hero.body.setSize(10, 10);
      this.hero.body.setOffset(7, 11);
      this.heroHalo = this.add.image(spawnX, spawnY, 'halo').setDepth(24).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.32).setScale(1.0);
    } else {
      this.hero.setPosition(spawnX, spawnY);
      this.hero.setVelocity(0, 0);
    }
    this.heroHalo.setAlpha(room.theme === 'temple' ? 0.42 : 0.12);
    this.heroHalo.setScale(room.theme === 'temple' ? 1.15 : 0.9);
    if (!this.transitionLock) this.bindRoomCamera(true);

    this.heroColliders.push(this.physics.add.collider(this.hero, this.wallGroup));
    if (this.pushBlock) {
      this.heroColliders.push(this.physics.add.collider(this.hero, this.pushBlock));
    }
    for (const en of this.enemies) {
      this.heroColliders.push(this.physics.add.overlap(this.hero, en, () => this.onHeroHitByEnemy(en)));
    }

    if (room.theme === 'temple') {
      this.ambientOverlay = this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, 0x1a1008, 0.22).setDepth(20);
    }

    this.promptText = this.add.text(spawnX, spawnY - 18, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6px',
      color: '#fff4c2',
      backgroundColor: '#1d1410cc',
      padding: { x: 3, y: 2 },
    }).setOrigin(0.5).setDepth(30).setVisible(false);

    dom.roomLabel.textContent = tRoom(roomKey);
    document.querySelectorAll('.mm-cell').forEach(el => {
      el.classList.toggle('active', el.dataset.room === roomKey);
      if (el.dataset.room === roomKey) el.classList.add('visited');
    });


  }


  ensureBigTreeTexture() {
    if (this.textures.exists('tree_big')) return;
    const src = this.textures.get('tiles').getSourceImage();
    const canvas = this.textures.createCanvas('tree_big', 64, 64);
    const ctx = canvas.getContext();
    ctx.imageSmoothingEnabled = false;
    const parts = [[57, 0, 0], [58, 16, 0], [59, 0, 16], [60, 16, 16]];
    for (const [idx, dx, dy] of parts) {
      const sx = (idx % 16) * 16;
      const sy = Math.floor(idx / 16) * 16;
      ctx.drawImage(src, sx, sy, 16, 16, dx * 2, dy * 2, 32, 32);
    }
    canvas.refresh();
  }

  bindRoomCamera(snap) {
    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    cam.setZoom(1);
    cam.setBounds(0, 0, ROOM_W, ROOM_H);
    if (this.hero) {
      cam.startFollow(this.hero, true, 0.16, 0.16);
      if (snap) cam.centerOn(this.hero.x, this.hero.y);
    }
  }

  syncHeroOutline() {
    if (!this.heroOutline || !this.hero) return;
    for (const o of this.heroOutline) {
      o.spr.setPosition(this.hero.x + o.ox, this.hero.y + o.oy);
      o.spr.setFrame(this.hero.frame.name);
      o.spr.setAlpha(0.85 * this.hero.alpha);
      o.spr.setVisible(this.hero.visible);
    }
  }

  captureView() {
    const rt = this.add.renderTexture(0, 0, ROOM_W, ROOM_H).setOrigin(0, 0).setDepth(60);
    const list = this.children.list
      .filter(o => o !== rt && o.visible && o.type !== 'RenderTexture' && o.depth < 60)
      .sort((a, b) => a.depth - b.depth);
    rt.draw(list);
    return rt;
  }

  slideToRoom(exit, dir) {
    this.transitionLock = true;
    this.hero.setVelocity(0, 0);
    const cam = this.cameras.main;
    const oldScrollX = cam.scrollX;
    const oldScrollY = cam.scrollY;
    cam.stopFollow();
    let oldRT = null;
    try { oldRT = this.captureView(); } catch (_) { oldRT = null; }
    this.loadRoom(exit.to, exit.spawnX, exit.spawnY, true);
    cam.stopFollow();
    cam.setScroll(oldScrollX, oldScrollY);
    if (!oldRT) {
      this.transitionLock = false;
      this.bindRoomCamera(true);
      return;
    }
    let newRT = null;
    try { newRT = this.captureView(); } catch (_) { newRT = null; }
    if (!newRT) {
      oldRT.destroy();
      this.transitionLock = false;
      this.bindRoomCamera(true);
      return;
    }
    const off = {
      north: { x: 0, y: -ROOM_H },
      south: { x: 0, y: ROOM_H },
      east: { x: ROOM_W, y: 0 },
      west: { x: -ROOM_W, y: 0 },
    }[dir];
    newRT.setPosition(off.x, off.y);
    this.slideCount = (this.slideCount || 0) + 1;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      oldRT.destroy();
      newRT.destroy();
      this.transitionLock = false;
      this.slideDoneCount = (this.slideDoneCount || 0) + 1;
      this.bindRoomCamera(false);
    };
    this.tweens.add({ targets: oldRT, x: -off.x, y: -off.y, duration: SLIDE_MS, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: newRT, x: 0, y: 0, duration: SLIDE_MS, ease: 'Sine.easeInOut', onComplete: finish });
    this.time.delayedCall(SLIDE_MS + 400, finish);
  }

  renderHud() {
    dom.heartsBar.innerHTML = '';
    for (let i = 0; i < MAX_HP / 2; i++) {
      const rem = this.hp - i * 2;
      const cls = rem >= 2 ? 'heart full' : (rem === 1 ? 'heart half' : 'heart empty');
      const span = document.createElement('span');
      span.className = cls;
      span.setAttribute('aria-hidden', 'true');
      dom.heartsBar.appendChild(span);
    }
    dom.coinVal.textContent = String(this.coins);
    dom.keyPill.classList.toggle('owned', this.hasKey);
  }

  openDialog(speaker, lines) {
    this.gameState = 'dialog';
    this.hero.setVelocity(0, 0);
    this.dialogQueue = lines.map(text => ({ speaker, text }));
    this.showCurrentDialog();
  }

  showCurrentDialog() {
    if (this.dialogQueue.length === 0) {
      dom.dialogBox.classList.add('hidden');
      this.gameState = 'playing';
      return;
    }
    const cur = this.dialogQueue[0];
    dom.dialogSpeaker.textContent = cur.speaker;
    dom.dialogText.textContent = cur.text;
    dom.dialogBox.classList.remove('hidden');
    audio.sfxTalk();
  }

  advanceDialog() {
    if (this.dialogQueue.length > 0) this.dialogQueue.shift();
    this.showCurrentDialog();
  }

  doAttack() {
    if (this.gameState !== 'playing') return;
    const now = this.time.now;
    if (now < this.attackCooldown) return;
    this.attackCooldown = now + 260;
    this.attackUntil = now + 170;
    this.hero.setVelocity(0, 0);
    audio.sfxSlash();

    const dirIdx = { DOWN: 0, UP: 1, LEFT: 2, RIGHT: 3 }[this.facing];
    this.hero.anims.stop();
    this.hero.setFrame(dirIdx * HERO_COLS + 3);

    const offsets = {
      DOWN:  { dx: 0, dy: 14, rot: Math.PI / 2 },
      UP:    { dx: 0, dy: -14, rot: -Math.PI / 2 },
      LEFT:  { dx: -14, dy: 1, rot: Math.PI },
      RIGHT: { dx: 14, dy: 1, rot: 0 },
    };
    const off = offsets[this.facing];
    const hx = this.hero.x + off.dx;
    const hy = this.hero.y + off.dy;

    const slash = this.add.sprite(hx, hy, 'slash', 0).setDepth(14).setRotation(off.rot);
    slash.play('slash-arc');
    slash.once('animationcomplete', () => slash.destroy());

    for (const p of this.pots) {
      if (!p.broken && Phaser.Math.Distance.Between(hx, hy, p.x, p.y) < 18) {
        this.breakPot(p);
      }
    }
    for (const en of this.enemies) {
      if (!en.active) continue;
      if (Phaser.Math.Distance.Between(hx, hy, en.x, en.y) < 22) {
        this.damageEnemy(en, off.dx, off.dy);
      }
    }
    if (this.chestSprite && !this.flags.chestOpened && Phaser.Math.Distance.Between(hx, hy, this.chestSprite.x, this.chestSprite.y) < 20) {
      this.openChest();
    }
  }

  breakPot(p) {
    p.broken = true;
    this.brokenPots.add(p.id);
    this.stats.potsBroken++;
    p.spr.setFrame(33).setDepth(2);
    if (p.collider) { p.collider.destroy(); p.collider = null; }
    audio.sfxPotBreak();
    this.spawnBurst(p.x, p.y, 0xd97d4e, 6);
    if (p.drop) this.spawnPickup(p.x, p.y, p.drop);
  }

  damageEnemy(en, dx, dy) {
    const now = this.time.now;
    if (now < en.getData('hurtUntil')) return;
    en.setData('hurtUntil', now + 220);
    const hp = en.getData('hp') - 1;
    en.setData('hp', hp);

    const len = Math.hypot(dx, dy) || 1;
    en.setVelocity((dx / len) * 140, (dy / len) * 140);
    en.setTintFill(0xffffff);
    en.anims.stop();
    en.setFrame(DIR_ROW[en.getData('dir') || 'DOWN'] * 5 + 4);
    this.time.delayedCall(120, () => { if (en.active) en.clearTint(); });
    this.cameras.main.shake(55, 0.006);
    this.spawnBurst(en.x, en.y, 0xfff099, 6);

    if (hp <= 0) {
      audio.sfxEnemyDefeat();
      this.defeatedEnemies.add(en.getData('id'));
      this.stats.enemiesDefeated++;
      this.spawnBurst(en.x, en.y, 0xffb84d, 10);
      const drop = Math.random() < 0.45 ? 'heart' : 'coin';
      this.spawnPickup(en.x, en.y, drop);
      en.destroy();

      if (this.roomKey === '0,-1' && this.enemies.every(e => !e.active)) {
        this.flags.relicUnsealed = true;
        audio.sfxSwitch();
        showToast(t('relicUnsealed'), 3200);
      }
    } else {
      audio.sfxEnemyHit();
    }
  }

  spawnPickup(x, y, type) {
    const frame = type === 'heart' ? 45 : 46;
    const spr = this.add.image(x, y, 'tiles', frame).setDepth(7);
    this.roomLayerGroup.add(spr);
    this.tweens.add({ targets: spr, y: y - 4, duration: 350, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.pickups.push({ spr, type, x, y, collected: false });
  }

  spawnBurst(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 10 + Math.random() * 10;
      const p = this.add.rectangle(x, y, 3, 3, color).setDepth(18);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        duration: 240,
        onComplete: () => p.destroy(),
      });
    }
  }

  onHeroHitByEnemy(en) {
    if (this.gameState !== 'playing' || !en.active) return;
    const now = this.time.now;
    if (now < this.invulnUntil) return;
    this.invulnUntil = now + 950;
    this.hp = Math.max(0, this.hp - 1);
    audio.sfxHurt();
    this.renderHud();
    this.cameras.main.shake(90, 0.012);
    this.hero.setTint(0xff7777);
    this.hero.anims.stop();
    this.hero.setFrame(DIR_ROW[this.facing] * HERO_COLS + 4);
    this.hurtUntil = this.time.now + 260;
    this.time.delayedCall(180, () => this.hero.clearTint());

    const dx = this.hero.x - en.x;
    const dy = this.hero.y - en.y;
    const len = Math.hypot(dx, dy) || 1;
    this.hero.setVelocity((dx / len) * 120, (dy / len) * 120);

    if (this.hp <= 0) this.triggerGameOver();
  }

  doInteract() {
    if (this.gameState === 'dialog') {
      this.advanceDialog();
      return;
    }
    if (this.gameState !== 'playing') return;

    if (this.elderSprite && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.elderSprite.x, this.elderSprite.y) < 32) {
      this.openDialog(t('elderTitle'), t('elderLines'));
      return;
    }
    if (this.chestSprite && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.chestSprite.x, this.chestSprite.y) < 28) {
      if (!this.flags.chestOpened) this.openChest();
      else showToast(t('chestEmpty'));
      return;
    }
    if (this.roomKey === '0,0' && !this.flags.doorUnlocked && this.hero.y < 56 && Math.abs(this.hero.x - 160) < 28) {
      if (this.hasKey) this.unlockNorthDoor();
      else showToast(t('doorLocked'), 2800);
      return;
    }
    if (this.roomKey === '1,0' && !this.flags.switchPressed && this.hero.y < 56 && Math.abs(this.hero.x - 160) < 28) {
      showToast(t('gateClosed'), 2600);
      return;
    }
    if (this.relicSprite && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.relicSprite.x, this.relicSprite.y) < 34) {
      this.tryClaimRelic();
      return;
    }
  }

  openChest() {
    this.flags.chestOpened = true;
    this.hasKey = true;
    this.chestSprite.setFrame(38);
    audio.sfxChest();
    this.renderHud();
    this.spawnBurst(this.chestSprite.x, this.chestSprite.y - 6, 0xfff099, 12);

    const keyPop = this.add.image(this.hero.x, this.hero.y - 16, 'tiles', 47).setDepth(28);
    this.tweens.add({ targets: keyPop, y: this.hero.y - 24, duration: 500, ease: 'Back.easeOut' });
    this.time.delayedCall(1400, () => keyPop.destroy());

    this.openDialog(t('chestFoundTitle'), [t('chestFoundText')]);
  }

  activateSwitch() {
    if (this.flags.switchPressed) return;
    this.flags.switchPressed = true;
    if (this.floorSwitchSprite) this.floorSwitchSprite.setFrame(35);
    audio.sfxSwitch();
    this.cameras.main.shake(120, 0.008);

    const px = this.hero.x, py = this.hero.y;
    this.loadRoom(this.roomKey, px, py, true);
    showToast(t('switchActivated'), 3200);
  }

  unlockNorthDoor() {
    if (this.flags.doorUnlocked) return;
    this.flags.doorUnlocked = true;
    audio.sfxDoorUnlock();
    this.spawnBurst(160, 24, 0xfff099, 14);
    const px = this.hero.x, py = this.hero.y;
    this.loadRoom(this.roomKey, px, py, true);
    showToast(t('doorUnlocked'), 2800);
  }

  tryClaimRelic() {
    if (this.flags.victory) return;
    if (!this.flags.relicUnsealed && this.enemies.some(e => e.active)) {
      showToast(t('relicSealed'), 2800);
      return;
    }
    this.flags.victory = true;
    this.gameState = 'celebrating';
    this.finishTime = Date.now();
    this.hero.setVelocity(0, 0);
    audio.stopBgm();
    audio.sfxVictory();

    this.spawnBurst(this.relicSprite.x, this.relicSprite.y, 0xfff099, 18);
    const flash = this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, 0xfff3b0, 0).setDepth(35);
    this.tweens.add({
      targets: flash,
      alpha: 0.75,
      duration: 650,
      yoyo: true,
      onComplete: () => {
        flash.destroy();
        this.gameState = 'victory';
        this.renderEndOverlay();
      },
    });
  }

  triggerGameOver() {
    this.gameState = 'gameover';
    this.hero.setVelocity(0, 0);
    audio.stopBgm();
    this.renderEndOverlay();
  }

  renderEndOverlay() {
    const isWin = this.gameState === 'victory';
    document.getElementById('end-title').textContent = isWin ? t('victoryTitle') : t('gameOverTitle');
    document.getElementById('end-sub').textContent = isWin ? t('victorySubtitle') : t('gameOverSubtitle');
    const mottoEl = document.getElementById('end-motto');
    mottoEl.textContent = isWin ? t('victoryMotto') : '';
    mottoEl.style.display = isWin ? 'block' : 'none';

    const elapsedSec = Math.max(1, Math.round(((this.finishTime || Date.now()) - (this.startTime || Date.now())) / 1000));
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    document.getElementById('end-stats').innerHTML = isWin ? `
      <div class="stat"><span>${t('statTime')}</span><strong>${mm}:${ss}</strong></div>
      <div class="stat"><span>${t('statPots')}</span><strong>${this.stats.potsBroken}</strong></div>
      <div class="stat"><span>${t('statEnemies')}</span><strong>${this.stats.enemiesDefeated}</strong></div>
      <div class="stat"><span>${t('statHearts')}</span><strong>${(this.hp / 2).toFixed(1)} / 5</strong></div>
    ` : '';
    dom.replayBtn.textContent = isWin ? t('replayBtn') : t('retryBtn');
    dom.endOverlay.classList.remove('hidden');
  }

  checkRoomTransitions() {
    if (this.transitionLock) return;
    const room = this.rooms[this.roomKey];
    if (!room || !room.exits) return;

    let exit = null;
    if (this.hero.y < 30 && Math.abs(this.hero.x - 160) < 22 && room.exits.north) {
      if (room.exits.north.requiresKey && !this.flags.doorUnlocked) {
        if (this.hasKey) this.unlockNorthDoor();
        else showToast(t('doorLocked'), 2200);
        return;
      }
      if (room.exits.north.requiresSwitch && !this.flags.switchPressed) {
        showToast(t('gateClosed'), 2200);
        return;
      }
      exit = room.exits.north;
    } else if (this.hero.y > ROOM_H - 14 && Math.abs(this.hero.x - 160) < 22 && room.exits.south) {
      exit = room.exits.south;
    } else if (this.hero.x > ROOM_W - 14 && Math.abs(this.hero.y - 128) < 24 && room.exits.east) {
      exit = room.exits.east;
    } else if (this.hero.x < 14 && Math.abs(this.hero.y - 128) < 24 && room.exits.west) {
      exit = room.exits.west;
    }

    if (exit) {
      const dir = exit === room.exits.north ? 'north' : exit === room.exits.south ? 'south' : exit === room.exits.east ? 'east' : 'west';
      this.slideToRoom(exit, dir);
    }
  }

  updateContextPrompt() {
    let label = '';
    if (this.elderSprite && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.elderSprite.x, this.elderSprite.y) < 32) {
      label = t('promptTalk');
    } else if (this.chestSprite && !this.flags.chestOpened && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.chestSprite.x, this.chestSprite.y) < 28) {
      label = t('promptOpen');
    } else if (this.roomKey === '0,0' && !this.flags.doorUnlocked && this.hasKey && this.hero.y < 56 && Math.abs(this.hero.x - 160) < 28) {
      label = t('promptUnlock');
    } else if (this.relicSprite && this.flags.relicUnsealed && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.relicSprite.x, this.relicSprite.y) < 34) {
      label = t('promptClaim');
    }
    if (label && this.gameState === 'playing') {
      this.promptText.setText(label).setPosition(this.hero.x, Math.max(24, this.hero.y - 18)).setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }
  }

  update(time, delta) {
    const sec = time * 0.005;
    for (const h of this.halos) {
      if (h.baseAlpha <= 0) continue;
      const flick = Math.sin(sec * 2.1 + h.phase) * 0.07 + Math.sin(sec * 5.3 + h.phase) * 0.04;
      h.spr.setScale(h.baseScale + flick);
      h.spr.setAlpha(Phaser.Math.Clamp(h.baseAlpha + flick * 0.7, 0.1, 0.95));
    }
    if (this.heroHalo && this.hero) {
      this.heroHalo.setPosition(this.hero.x, this.hero.y + 2);
    }

    this.syncHeroOutline();
    if (this.hero) {
      this.hero.setDepth(this.hero.y);
      if (this.heroOutline) {
        for (const o of this.heroOutline) o.spr.setDepth(this.hero.y - 0.1);
      }
    }

    if (this.gameState !== 'playing' || this.transitionLock) {
      if (this.hero) this.hero.setVelocity(0, 0);
      return;
    }

    if (time < this.invulnUntil) {
      this.hero.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.45 : 1);
    } else {
      this.hero.setAlpha(1);
    }

    if (time >= this.attackUntil && time >= (this.hurtUntil || 0) && moveInput) {
      const raw = moveInput.read();
      const vec = screenRelative2D(raw.x, raw.y);
      const mag = Math.hypot(vec.x, vec.y);
      if (mag > 0.05) {
        const nx = vec.x / Math.max(1, mag);
        const ny = vec.y / Math.max(1, mag);
        this.hero.setVelocity(nx * HERO_SPEED, ny * HERO_SPEED);
        if (Math.abs(nx) > Math.abs(ny)) this.facing = nx < 0 ? 'LEFT' : 'RIGHT';
        else this.facing = ny < 0 ? 'UP' : 'DOWN';
        const animKey = 'hero-walk-' + this.facing;
        if (this.hero.anims.currentAnim?.key !== animKey) this.hero.play(animKey, true);
      } else {
        this.hero.setVelocity(0, 0);
        this.hero.anims.stop();
        const dirIdx = DIR_ROW[this.facing];
        this.hero.setFrame(dirIdx * HERO_COLS);
      }
    }

    if (this.floorSwitchSprite && !this.flags.switchPressed) {
      const sx = this.floorSwitchSprite.x;
      const sy = this.floorSwitchSprite.y;
      const heroOn = Phaser.Math.Distance.Between(this.hero.x, this.hero.y, sx, sy) < 12;
      const blockOn = this.pushBlock && Phaser.Math.Distance.Between(this.pushBlock.x, this.pushBlock.y, sx, sy) < 13;
      if (heroOn || blockOn) this.activateSwitch();
    }

    if (this.roomKey === '0,0' && !this.flags.doorUnlocked && this.hasKey && this.hero.y < 46 && Math.abs(this.hero.x - 160) < 22) {
      this.unlockNorthDoor();
    }

    if (this.relicSprite && this.flags.relicUnsealed && !this.flags.victory && Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.relicSprite.x, this.relicSprite.y) < 20) {
      this.tryClaimRelic();
    }

    for (const pk of this.pickups) {
      if (pk.collected) continue;
      if (Phaser.Math.Distance.Between(this.hero.x, this.hero.y, pk.x, pk.y) < 16) {
        pk.collected = true;
        pk.spr.destroy();
        audio.sfxPickup();
        if (pk.type === 'heart') this.hp = Math.min(MAX_HP, this.hp + 2);
        else this.coins += 5;
        this.renderHud();
      }
    }

    for (const en of this.enemies) {
      if (!en.active) continue;
      if (time < en.getData('hurtUntil')) continue;
      const type = en.getData('type');
      const spd = en.getData('speed');
      const dist = Phaser.Math.Distance.Between(en.x, en.y, this.hero.x, this.hero.y);

      if (type === 'wisp' && dist < 130) {
        const ang = Math.atan2(this.hero.y - en.y, this.hero.x - en.x);
        en.setVelocity(Math.cos(ang) * spd, Math.sin(ang) * spd);
      } else {
        let timer = en.getData('aiTimer') - delta;
        if (timer <= 0) {
          timer = type === 'bat' ? 550 + Math.random() * 550 : 900 + Math.random() * 900;
          if (dist < 110 && Math.random() < 0.55) {
            const ang = Math.atan2(this.hero.y - en.y, this.hero.x - en.x);
            en.setData('vx', Math.cos(ang) * spd);
            en.setData('vy', Math.sin(ang) * spd);
          } else {
            const dirs = [[1,0],[-1,0],[0,1],[0,-1],[0,0]];
            const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
            en.setData('vx', dx * spd);
            en.setData('vy', dy * spd);
          }
        }
        en.setData('aiTimer', timer);
        en.setVelocity(en.getData('vx'), en.getData('vy'));
      }
    }

    for (const en of this.enemies) {
      if (!en.active || !en.body) continue;
      const vx = en.body.velocity.x, vy = en.body.velocity.y;
      if (Math.abs(vx) < 2 && Math.abs(vy) < 2) continue;
      const d = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'LEFT' : 'RIGHT') : (vy < 0 ? 'UP' : 'DOWN');
      if (en.getData('dir') !== d) en.setData('dir', d);
      const key = en.getData('type') + '-walk-' + d;
      if (time >= en.getData('hurtUntil') && en.anims.currentAnim?.key !== key) en.play(key, true);
    }

    this.updateContextPrompt();
    this.checkRoomTransitions();
  }
}

async function boot() {
  const [en, fr] = await Promise.all([
    fetch('strings/en.json').then(r => r.json()),
    fetch('strings/fr.json').then(r => r.json()),
  ]);
  STRINGS.en = en;
  STRINGS.fr = fr;
  try {
    const man = await fetch(SNES + '/manifest.json').then(r => r.ok ? r.text() : '');
    hasBigTree = man.includes('tree_big.png');
  } catch (_) { hasBigTree = false; }

  moveInput = createMoveInput({
    element: dom.joyEl,
    keyboard: true,
    azerty: true,
    gamepad: true,
    deadzone: 0.08,
    onStart: () => audio.unlock(),
  });

  dom.playBtn.addEventListener('click', () => activeScene?.startNewGame());
  dom.replayBtn.addEventListener('click', () => activeScene?.startNewGame());
  dom.langBtn.addEventListener('click', toggleLang);
  dom.titleLangBtn.addEventListener('click', toggleLang);
  dom.muteBtn.addEventListener('click', () => {
    audio.unlock();
    audio.toggleMute();
    updateStaticUIText();
  });
  dom.fsBtn.addEventListener('click', () => {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  });

  dom.dialogBox.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.unlock();
    activeScene?.advanceDialog();
  });

  const bindAct = (el, fn) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      el.classList.add('pressed');
      fn();
    });
    const up = () => el.classList.remove('pressed');
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  };
  bindAct(dom.btnAttack, () => {
    if (activeScene?.gameState === 'dialog') activeScene.advanceDialog();
    else activeScene?.doAttack();
  });
  bindAct(dom.btnInteract, () => activeScene?.doInteract());

  updateStaticUIText();

  phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-stage',
    width: VIEW_W,
    height: VIEW_H,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#140f0c',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    scene: [AdventureScene],
  });

  window.addEventListener('resize', () => {
    moveInput?.resize();
    updateStaticUIText();
  });
}

boot();
