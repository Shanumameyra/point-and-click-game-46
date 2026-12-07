// The Keeper's Last Light — bootstrap, game loop and input.
// Mouse: click a hotspot to walk there and use it; click an inventory
// item to select it, then click a hotspot to use it there.
// Keyboard: Tab cycles hotspots, Enter activates, 1–4 select an item,
// Esc closes dialogue, R restarts after winning or losing.

import { createState } from './state.js';
import { buildBrush, drawOutside, drawLampRoom } from './scene.js';
import { drawMara } from './character.js';
import {
  hotspotsFor, hotspotAt, activateHotspot, useItemOn, useItemAlone, walkTargetFor,
} from './hotspots.js';
import { slotAt } from './inventory.js';
import { drawHotspots, drawTitleBar, drawDialog, drawInventory, drawEndScreen } from './render.js';
import { closeDialog, showDialog, LINES } from './dialog.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;

const state = createState(seed);
const brush = buildBrush(seed);
let audio = null;

function beep(freq, dur = 0.08, type = 'sine', gain = 0.04) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch {
    // sound is garnish; a game with no audio still plays
  }
}

function chime() {
  beep(660, 0.09);
  setTimeout(() => beep(880, 0.12), 90);
}

function toSceneCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

// --- input: mouse -----------------------------------------------------------

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toSceneCoords(event);
  const hot = hotspotAt(state, x, y);
  state.hover = hot ? hot.id : null;
  canvas.style.cursor = hot || slotAt(state, x, y) >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const { x, y } = toSceneCoords(event);
  clickAt(x, y);
});

function clickAt(x, y) {
  // end screens: any click restarts
  if (state.scene === 'won' || state.scene === 'lost') {
    restart();
    return;
  }
  // dialogue open: first click finishes the line, second closes it
  if (state.dialog) {
    if (state.dialog.shown < state.dialog.text.length) {
      state.dialog.shown = state.dialog.text.length;
    } else {
      closeDialog(state);
    }
    return;
  }
  // inventory slot?
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (state.selected === item.id) {
      useItemAlone(state, item.id);
      beep(520, 0.07);
    } else {
      state.selected = item.id;
      state.message = `${item.name} selected — click where to use it.`;
      state.messageUntil = state.time + 4;
      beep(440, 0.05);
    }
    return;
  }
  // hotspot?
  const hot = hotspotAt(state, x, y);
  if (hot) {
    if (state.selected) {
      const itemId = state.selected;
      state.mara.targetX = walkTargetFor(hot);
      state.pendingUse = { itemId, hotspot: hot };
      state.mara.walking = true;
    } else {
      state.mara.targetX = walkTargetFor(hot);
      state.pendingHotspot = hot;
      state.mara.walking = true;
    }
    beep(520, 0.05);
    return;
  }
  // empty ground: just walk there
  state.mara.targetX = Math.max(60, Math.min(1220, x));
  state.pendingHotspot = null;
  state.pendingUse = null;
  state.mara.walking = true;
}

// --- input: keyboard --------------------------------------------------------

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    if (state.scene === 'won' || state.scene === 'lost') restart();
    return;
  }
  if (state.scene === 'won' || state.scene === 'lost') return;
  if (event.key === 'Escape') {
    if (state.dialog) closeDialog(state);
    state.selected = null;
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (state.dialog) {
      if (state.dialog.shown < state.dialog.text.length) {
        state.dialog.shown = state.dialog.text.length;
      } else {
        closeDialog(state);
      }
      return;
    }
    const list = hotspotsFor(state);
    const idx = state.focusIndex >= 0 ? state.focusIndex : 0;
    const hot = list[idx];
    if (hot) {
      if (state.selected) {
        state.mara.targetX = walkTargetFor(hot);
        state.pendingUse = { itemId: state.selected, hotspot: hot };
      } else {
        state.mara.targetX = walkTargetFor(hot);
        state.pendingHotspot = hot;
      }
      state.mara.walking = true;
    }
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const list = hotspotsFor(state);
    state.focusIndex = (state.focusIndex + 1) % list.length;
    state.hover = list[state.focusIndex].id;
    return;
  }
  const digit = Number(event.key);
  if (digit >= 1 && digit <= state.inventory.length) {
    const item = state.inventory[digit - 1];
    state.selected = state.selected === item.id ? null : item.id;
  }
});

function restart() {
  const fresh = createState(seed);
  Object.assign(state, fresh);
  state.dialog = null;
  showDialog(state, LINES.intro);
  state.dialog.shown = LINES.intro.text.length;
}

// --- loop -------------------------------------------------------------------

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.time += dt;
    // dusk timer
    if (state.scene === 'outside' || state.scene === 'lamp-room') {
      state.duskLeft = Math.max(0, state.duskLeft - dt);
      if (state.duskLeft <= 0) {
        state.scene = 'lost';
      }
    }
    // typewriter
    if (state.dialog && state.dialog.shown < state.dialog.text.length) {
      state.dialog.shown = Math.min(
        state.dialog.text.length,
        state.dialog.shown + dt * 45,
      );
    }
    // walking
    const m = state.mara;
    if (m.walking) {
      const dx = m.targetX - m.x;
      const speed = 260;
      if (Math.abs(dx) < 4) {
        m.x = m.targetX;
        m.walking = false;
        m.bob = 0;
        if (state.pendingUse) {
          const { itemId, hotspot } = state.pendingUse;
          state.pendingUse = null;
          const ok = useItemOn(state, itemId, hotspot);
          if (ok) chime();
        } else if (state.pendingHotspot) {
          const hot = state.pendingHotspot;
          state.pendingHotspot = null;
          const wasLampLit = state.flags.lampLit;
          activateHotspot(state, hot);
          if (state.flags.lampLit && !wasLampLit) chime();
          else beep(520, 0.06);
        }
      } else {
        m.face = dx > 0 ? 1 : -1;
        m.x += Math.sign(dx) * speed * dt;
      }
    }
  }

  render(state.time);
  requestAnimationFrame(frame);
}

function render(time) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.scene === 'lamp-room' || (state.scene === 'won' && state.flags.doorUnlocked)) {
    drawLampRoom(ctx, state, time);
    if (state.scene === 'lamp-room') drawMara(ctx, state, time);
  } else if (state.scene === 'lost') {
    drawOutside(ctx, state, brush, time);
  } else {
    drawOutside(ctx, state, brush, time);
    drawMara(ctx, state, time);
  }
  if (state.scene !== 'won' && state.scene !== 'lost') {
    drawHotspots(ctx, state, hotspotsFor(state), time);
  }
  drawTitleBar(ctx, state);
  if (state.scene !== 'won' && state.scene !== 'lost') drawDialog(ctx, state, time);
  drawInventory(ctx, state);
  if (state.scene === 'won' || state.scene === 'lost') {
    drawEndScreen(ctx, state);
  }
}

// --- start ------------------------------------------------------------------

const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  state.time = 3.2; // a lived-in moment: waves mid-swing, beam mid-sweep
} else {
  showDialog(state, LINES.intro);
  state.dialog.shown = LINES.intro.text.length;
}

// expose a tiny handle for automated playtests (no network, no cheating:
// it only reports what the game already shows)
window.__keeper = {
  state,
  clickAt,
  restart,
  hotspots: () => hotspotsFor(state),
};

requestAnimationFrame(frame);
