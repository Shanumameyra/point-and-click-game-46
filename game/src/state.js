// Game state: one object holds everything the puzzle, the timer and the
// NPC's memory need. Nothing here touches the canvas; render.js draws it.

export const DUSK_SECONDS = 300; // five minutes of daylight to light the lamp

export function createState(seed) {
  return {
    seed,
    scene: 'outside', // 'outside' | 'lamp-room' | 'won' | 'lost'
    time: 0, // seconds since the game started (frozen by ?shot=)
    duskLeft: DUSK_SECONDS,
    mara: { x: 330, y: 560, targetX: 330, walking: false, face: 1, bob: 0 },
    inventory: [
      { id: 'letter', name: 'Torn Letter', kind: 'letter' },
      { id: 'lantern', name: 'Rusty Lantern', kind: 'lantern' },
    ],
    selected: null, // inventory id currently selected, or null
    flags: {
      metGull: false, // the gull has been talked to
      hasKey: false, // brass key picked up
      chestOpen: false, // the chest has been opened
      hasOil: false, // lamp oil taken from the chest
      doorUnlocked: false, // lighthouse door unlocked
      lampLit: false, // the lamp is burning
      readLetter: false,
    },
    dialog: null, // { speaker, text, shown } or null
    dialogQueue: [],
    hover: null, // hotspot id under the mouse
    focusIndex: -1, // keyboard-cycled hotspot index
    message: null, // short toast line above the inventory
    messageUntil: 0,
    startedAt: 0,
    wonAt: null,
    steps: 0, // meaningful clicks, for the score
  };
}

export function addItem(state, item) {
  if (!state.inventory.some((it) => it.id === item.id)) {
    state.inventory.push(item);
  }
}

export function hasItem(state, id) {
  return state.inventory.some((it) => it.id === id);
}

export function score(state) {
  const timeBonus = state.scene === 'won' ? Math.max(0, Math.ceil(state.duskLeft)) * 10 : 0;
  return timeBonus + Math.max(0, 500 - state.steps * 15);
}

export function duskFraction(state) {
  return Math.max(0, Math.min(1, state.duskLeft / DUSK_SECONDS));
}
