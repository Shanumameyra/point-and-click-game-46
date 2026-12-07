// Deterministic screenshot states: ?shot=cover|gull|door|win&seed=1 puts
// the game into a real, reachable state — the same states a player reaches
// by clicking — so each screenshot is a true render of the game itself.

import { addItem } from './state.js';
import { LINES, showDialog } from './dialog.js';

export function applyShot(state, shot) {
  state.dialog = null;
  switch (shot) {
    case 'cover': {
      // opening: Mara mid-scene, intro dialogue showing, 2 inventory items
      state.scene = 'outside';
      state.mara.x = 330;
      state.duskLeft = 300;
      state.hover = 'chest';
      state.focusIndex = 1;
      showDialog(state, LINES.intro);
      state.dialog.shown = LINES.intro.text.length;
      break;
    }
    case 'gull': {
      // after talking to the gull: key in hand, 3 inventory items
      state.scene = 'outside';
      state.mara.x = 560;
      state.flags.metGull = true;
      state.flags.hasKey = true;
      addItem(state, { id: 'key', name: 'Brass Key', kind: 'key' });
      state.duskLeft = 242;
      state.hover = 'gull';
      showDialog(state, LINES.keyTaken);
      state.dialog.shown = LINES.keyTaken.text.length;
      break;
    }
    case 'door': {
      // chest opened, oil taken, door unlocked: inside the lamp room
      state.scene = 'lamp-room';
      state.mara.x = 640;
      state.mara.y = 620;
      state.flags.metGull = true;
      state.flags.hasKey = true;
      state.flags.chestOpen = true;
      state.flags.hasOil = true;
      state.flags.doorUnlocked = true;
      addItem(state, { id: 'key', name: 'Brass Key', kind: 'key' });
      addItem(state, { id: 'oil', name: 'Lamp Oil', kind: 'oil' });
      state.duskLeft = 173;
      state.hover = 'lamp';
      showDialog(state, LINES.lampRoom);
      state.dialog.shown = LINES.lampRoom.text.length;
      break;
    }
    case 'win': {
      // the lamp is lit: the win screen over the glowing lamp room
      state.scene = 'won';
      state.mara.x = 640;
      state.mara.y = 620;
      state.flags.metGull = true;
      state.flags.hasKey = true;
      state.flags.chestOpen = true;
      state.flags.hasOil = true;
      state.flags.doorUnlocked = true;
      state.flags.lampLit = true;
      addItem(state, { id: 'key', name: 'Brass Key', kind: 'key' });
      addItem(state, { id: 'oil', name: 'Lamp Oil', kind: 'oil' });
      state.duskLeft = 148;
      state.steps = 6;
      state.wonAt = 152;
      showDialog(state, LINES.lampLit);
      state.dialog.shown = LINES.lampLit.text.length;
      break;
    }
    default:
      showDialog(state, LINES.intro);
      state.dialog.shown = LINES.intro.text.length;
      break;
  }
  // freeze the clock for a stable screenshot
  state.frozen = true;
}
