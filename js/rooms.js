// 5 connected 20x14 (320x224) rooms for Sanctuary of Light Intro Level
// Tile indices match assets/sprites/tiles.png (16x16 grid)

export const TILE_SIZE = 16;
export const ROOM_COLS = 20;
export const ROOM_ROWS = 14;
export const ROOM_W = ROOM_COLS * TILE_SIZE; // 320
export const ROOM_H = ROOM_ROWS * TILE_SIZE; // 224

// Helper to build a standard temple room grid
function makeTempleGrid({ north = 'wall', south = 'wall', east = 'wall', west = 'wall', carpet = false, sunlit = false } = {}) {
  const g = [];
  for (let r = 0; r < ROOM_ROWS; r++) {
    const row = [];
    for (let c = 0; c < ROOM_COLS; c++) {
      let t = ((r + c) % 2 === 0) ? 16 : 17;
      if (carpet && (c === 9 || c === 10) && r >= 2 && r <= 12) t = 18;
      if (sunlit && r >= 4 && r <= 9 && c >= 5 && c <= 14 && (c === 6 || c === 7 || c === 12 || c === 13)) t = 19;

      // Perimeter walls
      if (r === 0) t = 20;
      else if (r === 1) t = 21;
      else if (r === ROOM_ROWS - 1) t = 20;
      else if (c === 0 || c === ROOM_COLS - 1) t = 23;

      // Door openings
      if ((c === 9 || c === 10) && (r === 0 || r === 1)) {
        if (north === 'open') t = 24;
        else if (north === 'locked') t = (r === 1 ? 27 : 20);
        else if (north === 'gate') t = (r === 1 ? 25 : 20);
      }
      if ((c === 9 || c === 10) && r === ROOM_ROWS - 1) {
        if (south === 'open') t = 24;
        else if (south === 'stairs') t = 28;
      }
      if ((r === 7 || r === 8) && c === ROOM_COLS - 1 && east === 'open') t = 77;
      if ((r === 7 || r === 8) && c === 0 && west === 'open') t = 77;

      row.push(t);
    }
    g.push(row);
  }
  // Wall drop shadows on the floor (72 north, 73 west, 74 north-west corner, 75 east)
  const floorish = new Set([16, 17, 19, 90, 91, 92]);
  for (let c = 1; c < ROOM_COLS - 1; c++) {
    if (floorish.has(g[2][c])) g[2][c] = 72;
  }
  for (let r = 3; r < ROOM_ROWS - 1; r++) {
    if (floorish.has(g[r][1])) g[r][1] = 73;
    if (floorish.has(g[r][ROOM_COLS - 2])) g[r][ROOM_COLS - 2] = 75;
  }
  if (g[2][1] === 72 || g[2][1] === 73) g[2][1] = 74;
  // Stone wall corners
  g[0][0] = 84; g[0][ROOM_COLS - 1] = 85;
  g[ROOM_ROWS - 1][0] = 86; g[ROOM_ROWS - 1][ROOM_COLS - 1] = 87;
  return g;
}

// Helper to build Sanctuary Courtyard (0, 1)
function makeCourtyardGrid() {
  const g = [];
  for (let r = 0; r < ROOM_ROWS; r++) {
    const row = [];
    for (let c = 0; c < ROOM_COLS; c++) {
      let t = ((r * 3 + c * 5) % 7 === 0) ? 2 : ((r * 5 + c * 2) % 11 === 0 ? 3 : ((r + c) % 2));
      // North sanctuary wall & temple archway
      if (r === 0) t = 7;
      else if (r === 1) t = 8;
      if (r === 1 && c === 8) t = 9;
      if (r === 1 && c === 11) t = 10;
      if ((r === 0 || r === 1) && (c === 9 || c === 10)) t = (r === 0 ? 11 : 6);

      // Central sandstone path
      if (r >= 2 && r <= 11 && (c === 9 || c === 10)) t = 4;
      // Horizontal crossbar in the UPPER third: upright cross, never inverted.
      if ((r === 4 || r === 5) && c >= 5 && c <= 14) t = 4;
      // 2x2 SNES fountain on left (cols 3-4, rows 5-6)
      if (c === 3 && r === 5) t = 96;
      if (c === 4 && r === 5) t = 97;
      if (c === 3 && r === 6) t = 98;
      if (c === 4 && r === 6) t = 99;
      // Perimeter hedges
      if (r === ROOM_ROWS - 1 || c === 0 || c === ROOM_COLS - 1) t = 15;
      if ((r === 0 || r === 1) && (c === 0 || c === ROOM_COLS - 1)) t = 7;

      row.push(t);
    }
    g.push(row);
  }
  // Grass/cobble transition edges (tiles 64-71) around the sandstone paths.
  const isPath = (v) => v === 4 || v === 5;
  const grass = new Set([0, 1, 2, 3]);
  const src = g.map(row => [...row]);
  for (let r = 1; r < ROOM_ROWS - 1; r++) {
    for (let c = 1; c < ROOM_COLS - 1; c++) {
      if (!grass.has(src[r][c])) continue;
      const n = isPath(src[r - 1][c]);
      const so = isPath(src[r + 1][c]);
      const e = isPath(src[r][c + 1]);
      const w = isPath(src[r][c - 1]);
      if (n && w) g[r][c] = 71;       // path to south-east -> corner se
      else if (n && e) g[r][c] = 70;  // corner sw
      else if (so && w) g[r][c] = 69; // corner ne
      else if (so && e) g[r][c] = 68; // corner nw
      else if (n) g[r][c] = 65;       // cobble edge south side
      else if (so) g[r][c] = 64;      // cobble edge north side
      else if (w) g[r][c] = 66;       // cobble edge east side
      else if (e) g[r][c] = 67;       // cobble edge west side
    }
  }
  return g;
}

// Solid tiles set
export const SOLID_TILES = new Set([7, 8, 9, 10, 14, 15, 20, 21, 22, 23, 25, 27, 29, 30, 31, 63, 76, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 96, 97, 98, 99]);

export function buildRooms() {
  // 1. Courtyard (0, 1)
  const courtyard = {
    key: '0,1',
    theme: 'courtyard',
    grid: makeCourtyardGrid(),
    trees: [
      { col: 1, row: 2 }, { col: 17, row: 2 },
      { col: 1, row: 10 }, { col: 17, row: 10 }
    ],
    torches: [
      { col: 7, row: 1 }, { col: 12, row: 1 }
    ],
    pots: [
      { id: 'c_p1', col: 6, row: 4, drop: 'coin' },
      { id: 'c_p2', col: 13, row: 4, drop: 'heart' },
      { id: 'c_p3', col: 6, row: 10, drop: 'coin' },
      { id: 'c_p4', col: 13, row: 10, drop: 'coin' }
    ],
    elder: { col: 12, row: 6 },
    monuments: [{ col: 15, row: 5 }],
    enemies: [],
    exits: {
      north: { to: '0,0', spawnX: 160, spawnY: 192 }
    }
  };

  // 2. Entrance Hall (0, 0) — Hall of Torches
  const hallGrid = makeTempleGrid({ north: 'locked', south: 'stairs', east: 'open', west: 'wall', carpet: true });
  // Pillars for tactical combat
  hallGrid[5][5] = 30;
  hallGrid[5][14] = 30;
  hallGrid[9][5] = 30;
  hallGrid[9][14] = 30;
  // Stained glass decor on north wall
  hallGrid[1][4] = 88;
  hallGrid[1][15] = 89;

  const hall = {
    key: '0,0',
    theme: 'temple',
    grid: hallGrid,
    torches: [
      { col: 7, row: 1 }, { col: 12, row: 1 },
      { col: 2, row: 1 }, { col: 17, row: 1 }
    ],
    pots: [
      { id: 'h_p1', col: 3, row: 4, drop: 'heart' },
      { id: 'h_p2', col: 3, row: 10, drop: 'coin' },
      { id: 'h_p3', col: 16, row: 4, drop: 'coin' },
      { id: 'h_p4', col: 16, row: 10, drop: 'heart' }
    ],
    enemies: [
      { id: 'h_e1', type: 'beetle', col: 6, row: 7 },
      { id: 'h_e2', type: 'beetle', col: 13, row: 6 }
    ],
    lockedDoor: { cols: [9, 10], row: 1 },
    exits: {
      south: { to: '0,1', spawnX: 160, spawnY: 46 },
      east:  { to: '1,0', spawnX: 30,  spawnY: 128 },
      north: { to: '0,-1', spawnX: 160, spawnY: 192, requiresKey: true }
    }
  };

  // 3. Chamber of the Switch (1, 0)
  const switchGrid = makeTempleGrid({ north: 'gate', south: 'wall', east: 'wall', west: 'open' });
  switchGrid[4][5] = 30;
  switchGrid[4][14] = 30;
  switchGrid[10][5] = 30;
  switchGrid[10][14] = 30;

  const switchRoom = {
    key: '1,0',
    theme: 'temple',
    grid: switchGrid,
    torches: [
      { col: 6, row: 1 }, { col: 13, row: 1 }
    ],
    braziers: [
      { col: 8, row: 3 }, { col: 11, row: 3 }
    ],
    floorSwitch: { col: 11, row: 7 },
    pushBlock: { col: 9, row: 7 },
    pots: [
      { id: 's_p1', col: 3, row: 3, drop: 'coin' },
      { id: 's_p2', col: 16, row: 11, drop: 'heart' }
    ],
    enemies: [
      { id: 's_e1', type: 'wisp', col: 13, row: 5 },
      { id: 's_e2', type: 'wisp', col: 13, row: 10 }
    ],
    barredGate: { cols: [9, 10], row: 1 },
    exits: {
      west:  { to: '0,0',  spawnX: 290, spawnY: 128 },
      north: { to: '1,-1', spawnX: 160, spawnY: 192, requiresSwitch: true }
    }
  };

  // 4. Vault of the Key (1, -1)
  const vaultGrid = makeTempleGrid({ north: 'wall', south: 'open', east: 'wall', west: 'wall', carpet: true });
  vaultGrid[1][6] = 89;
  vaultGrid[1][13] = 88;
  vaultGrid[6][4] = 30;
  vaultGrid[6][15] = 30;

  const vaultRoom = {
    key: '1,-1',
    theme: 'temple',
    grid: vaultGrid,
    torches: [
      { col: 4, row: 1 }, { col: 9, row: 1 }, { col: 15, row: 1 }
    ],
    chest: { col: 9.5, row: 4 },
    pots: [
      { id: 'v_p1', col: 3, row: 9, drop: 'heart' },
      { id: 'v_p2', col: 16, row: 9, drop: 'coin' }
    ],
    enemies: [
      { id: 'v_e1', type: 'beetle', col: 7, row: 8 },
      { id: 'v_e2', type: 'bat', col: 13, row: 6 },
      { id: 'v_e3', type: 'bat', col: 6, row: 5 }
    ],
    exits: {
      south: { to: '1,0', spawnX: 160, spawnY: 46 }
    }
  };

  // 5. The Sealed Nave & Relic Chamber (0, -1)
  const naveGrid = makeTempleGrid({ north: 'wall', south: 'open', east: 'wall', west: 'wall', carpet: true, sunlit: true });
  naveGrid[1][5] = 88;
  naveGrid[1][9] = 63;
  naveGrid[1][10] = 63;
  naveGrid[1][14] = 89;
  // Mosaic medallions flanking the altar carpet
  naveGrid[6][7] = 94;
  naveGrid[6][12] = 94;
  naveGrid[4][9] = 29; // Altar pedestal
  naveGrid[4][10] = 29;

  const naveRoom = {
    key: '0,-1',
    theme: 'temple',
    grid: naveGrid,
    torches: [
      { col: 3, row: 1 }, { col: 7, row: 1 }, { col: 12, row: 1 }, { col: 16, row: 1 }
    ],
    braziers: [
      { col: 6, row: 4, alwaysLit: true }, { col: 13, row: 4, alwaysLit: true },
      { col: 6, row: 9, alwaysLit: true }, { col: 13, row: 9, alwaysLit: true }
    ],
    relic: { col: 9.5, row: 3.8 },
    pots: [
      { id: 'n_p1', col: 3, row: 10, drop: 'heart' },
      { id: 'n_p2', col: 16, row: 10, drop: 'heart' }
    ],
    enemies: [
      { id: 'n_e1', type: 'wisp', col: 6, row: 7 },
      { id: 'n_e2', type: 'wisp', col: 13, row: 7 },
      { id: 'n_e3', type: 'beetle', col: 10, row: 8 }
    ],
    exits: {
      south: { to: '0,0', spawnX: 160, spawnY: 46 }
    }
  };

  return {
    '0,1': courtyard,
    '0,0': hall,
    '1,0': switchRoom,
    '1,-1': vaultRoom,
    '0,-1': naveRoom
  };
}
