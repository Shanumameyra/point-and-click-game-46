// Hotspots: the three clickable things outside, the three inside the lamp
// room, and what happens when Mara reaches each one. Walking is part of
// the feel: Mara walks to the hotspot first, then the action plays.

import { addItem } from './state.js';
import { lineFor, showDialog, LINES } from './dialog.js';

// Hotspot geometry is in the 1280x720 scene space.
export const OUTSIDE_HOTSPOTS = [
  {
    id: 'door', label: 'Lighthouse Door', x: 985, y: 470, r: 62,
    walkX: 930, hint: 'The door to the lamp room',
  },
  {
    id: 'chest', label: 'Wooden Chest', x: 700, y: 590, r: 52,
    walkX: 640, hint: 'An old sea chest on the pier',
  },
  {
    id: 'gull', label: 'Seagull', x: 520, y: 430, r: 46,
    walkX: 560, hint: 'A gull, guarding something shiny',
  },
];

export const LAMP_ROOM_HOTSPOTS = [
  {
    id: 'lamp', label: 'The Great Lamp', x: 640, y: 300, r: 110,
    walkX: 640, hint: 'The great lamp, dark and cold',
  },
  {
    id: 'window', label: 'Round Window', x: 180, y: 260, r: 60,
    walkX: 300, hint: 'The coast below, turning amber',
  },
  {
    id: 'stairs', label: 'Winding Stairs', x: 1100, y: 600, r: 55,
    walkX: 1000, hint: 'Back down to the shore',
  },
];

export function hotspotsFor(state) {
  return state.scene === 'lamp-room' ? LAMP_ROOM_HOTSPOTS : OUTSIDE_HOTSPOTS;
}

export function hotspotAt(state, x, y) {
  if (state.scene === 'won' || state.scene === 'lost') return null;
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Mara has arrived at a hotspot: resolve the puzzle step.
export function activateHotspot(state, hotspot) {
  const f = state.flags;
  state.steps += 1;
  switch (hotspot.id) {
    case 'gull': {
      if (!f.metGull) {
        f.metGull = true;
        f.hasKey = true;
        addItem(state, { id: 'key', name: 'Brass Key', kind: 'key' });
        showDialog(state, LINES.gullFirst);
      } else {
        showDialog(state, LINES.gullAgain);
      }
      break;
    }
    case 'chest': {
      if (f.chestOpen) {
        showDialog(state, lineFor('chest', state));
      } else if (f.hasKey) {
        f.chestOpen = true;
        f.hasOil = true;
        addItem(state, { id: 'oil', name: 'Lamp Oil', kind: 'oil' });
        showDialog(state, lineFor('chest', state));
      } else {
        showDialog(state, lineFor('chest', state));
      }
      break;
    }
    case 'door': {
      if (f.doorUnlocked) {
        state.scene = 'lamp-room';
        state.mara.y = 620;
        state.mara.x = 640;
        state.mara.targetX = 640;
        showDialog(state, lineFor('lampRoom', state));
      } else if (f.hasKey) {
        f.doorUnlocked = true;
        state.scene = 'lamp-room';
        state.mara.y = 620;
        state.mara.x = 640;
        state.mara.targetX = 640;
        showDialog(state, lineFor('door', state));
      } else {
        showDialog(state, lineFor('door', state));
      }
      break;
    }
    case 'lamp': {
      if (f.lampLit) {
        showDialog(state, lineFor('lamp', state));
      } else if (f.hasOil) {
        f.lampLit = true;
        state.scene = 'won';
        state.wonAt = state.time;
        showDialog(state, lineFor('lamp', state));
      } else {
        showDialog(state, lineFor('lamp', state));
      }
      break;
    }
    case 'window':
      showDialog(state, lineFor('window', state));
      break;
    case 'stairs':
      state.scene = 'outside';
      state.mara.y = 560;
      state.mara.x = 930;
      state.mara.targetX = 930;
      showDialog(state, { speaker: 'Mara', text: 'Back outside. The dusk is waiting — the lamp is not lit yet.' });
      break;
    default:
      break;
  }
}

// Use a selected inventory item on a hotspot (click item, then hotspot).
export function useItemOn(state, itemId, hotspot) {
  const f = state.flags;
  state.steps += 1;
  const good =
    (itemId === 'key' && hotspot.id === 'door' && !f.doorUnlocked) ||
    (itemId === 'key' && hotspot.id === 'chest' && !f.chestOpen) ||
    (itemId === 'oil' && hotspot.id === 'lamp' && !f.lampLit) ||
    (itemId === 'lantern' && hotspot.id === 'lamp' && !f.lampLit);
  if (good) {
    state.selected = null;
    activateHotspot(state, hotspot);
    return true;
  }
  if (itemId === 'letter') {
    f.readLetter = true;
    showDialog(state, lineFor('letter', state));
    return true;
  }
  if (itemId === 'lantern' && hotspot.id === 'door') {
    showDialog(state, { speaker: 'Mara', text: 'The lantern lights the stairs, not the lock. I need the brass key.' });
    return true;
  }
  showDialog(state, lineFor('wrong-use', state));
  return false;
}

// Use a selected inventory item on its own (click it twice / press Enter).
export function useItemAlone(state, itemId) {
  const f = state.flags;
  state.steps += 1;
  if (itemId === 'letter') {
    f.readLetter = true;
    showDialog(state, lineFor('letter', state));
  } else if (itemId === 'lantern') {
    showDialog(state, lineFor('lantern', state));
  } else if (itemId === 'key') {
    showDialog(state, { speaker: 'Mara', text: 'A brass key. It fits the chest — and the lighthouse door.' });
  } else if (itemId === 'oil') {
    showDialog(state, { speaker: 'Mara', text: 'Lamp oil, thick and clear. The great lamp drinks this.' });
  }
  state.selected = null;
}

// Walk target for a click: Mara stops a little short of the hotspot.
export function walkTargetFor(hotspot) {
  return hotspot.walkX;
}

// Expose for tests: does the game have a complete solution path?
export function solutionPath() {
  return ['gull', 'chest', 'door', 'lamp'];
}
