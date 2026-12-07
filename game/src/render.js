// HUD rendering: title bar with the dusk timer, hotspot labels and glow,
// the dialogue box, the inventory strip, and the win/lose screens.
// Everything is drawn on the same canvas, so a screenshot shows the
// whole game at once.

import { drawItemIcon, STRIP, slotRect } from './inventory.js';
import { score } from './state.js';

const FONT = 'Georgia, "Times New Roman", serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Hotspot glow rings + labels, drawn over the scene.
export function drawHotspots(ctx, state, hotspots, time) {
  if (state.scene === 'won' || state.scene === 'lost') return;
  for (let i = 0; i < hotspots.length; i++) {
    const h = hotspots[i];
    const isHover = state.hover === h.id;
    const isFocus = state.focusIndex === i;
    const pulse = 0.5 + 0.3 * Math.sin(time * 3 + i * 2);
    ctx.save();
    ctx.strokeStyle = isHover || isFocus
      ? 'rgba(255, 215, 106, 0.95)'
      : `rgba(255, 215, 106, ${pulse})`;
    ctx.lineWidth = isHover || isFocus ? 3.5 : 2;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + 6 + Math.sin(time * 2 + i) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // small diamond marker above the hotspot
    ctx.fillStyle = isHover || isFocus ? '#ffd76a' : 'rgba(255, 215, 106, 0.8)';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - h.r - 16);
    ctx.lineTo(h.x + 7, h.y - h.r - 8);
    ctx.lineTo(h.x, h.y - h.r);
    ctx.lineTo(h.x - 7, h.y - h.r - 8);
    ctx.closePath();
    ctx.fill();
    // label on hover / keyboard focus
    if (isHover || isFocus) {
      ctx.font = `600 15px ${FONT}`;
      const w = ctx.measureText(h.label).width + 22;
      const lx = Math.max(8, Math.min(1280 - w - 8, h.x - w / 2));
      const ly = h.y - h.r - 46;
      ctx.fillStyle = 'rgba(20, 14, 30, 0.88)';
      roundRect(ctx, lx, ly, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 14);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();
  }
}

export function drawTitleBar(ctx, state) {
  ctx.fillStyle = 'rgba(20, 14, 30, 0.72)';
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = '#f5e9c9';
  ctx.font = `600 20px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('The Keeper’s Last Light', 18, 23);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = '#c9b896';
  ctx.fillText('a point-and-click tale', 300, 24);
  // dusk timer
  const mins = Math.floor(state.duskLeft / 60);
  const secs = Math.floor(state.duskLeft % 60);
  const label = `Dusk in ${mins}:${String(secs).padStart(2, '0')}`;
  ctx.font = `600 18px ${FONT}`;
  const urgent = state.duskLeft < 60;
  ctx.fillStyle = urgent ? '#ff8a6a' : '#ffd76a';
  const tw = ctx.measureText(label).width;
  ctx.fillText(label, 1280 - tw - 18, 23);
  // timer bar
  const frac = Math.max(0, state.duskLeft / 300);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(1280 - tw - 218, 34, 180, 4);
  ctx.fillStyle = urgent ? '#ff8a6a' : '#ffd76a';
  ctx.fillRect(1280 - tw - 218, 34, 180 * frac, 4);
  ctx.textBaseline = 'alphabetic';
}

export function drawDialog(ctx, state, time) {
  if (!state.dialog) return;
  const d = state.dialog;
  const boxX = 90, boxY = 56, boxW = 1100, boxH = 108;
  const text = d.text.slice(0, d.shown);
  const complete = d.shown >= d.text.length;
  ctx.fillStyle = 'rgba(16, 11, 26, 0.92)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = `600 16px ${FONT}`;
  ctx.fillText(d.speaker, boxX + 24, boxY + 30);
  ctx.fillStyle = '#f5e9c9';
  ctx.font = `19px ${FONT}`;
  wrapText(ctx, text, boxX + 24, boxY + 58, boxW - 48, 26);
  if (complete) {
    ctx.fillStyle = '#c9b896';
    ctx.font = `13px ${FONT}`;
    ctx.globalAlpha = Math.sin(time * 4) > 0 ? 1 : 0.35;
    ctx.fillText('click or press Enter to continue ▸', boxX + boxW - 230, boxY + boxH - 14);
    ctx.globalAlpha = 1;
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

export function drawInventory(ctx, state) {
  // strip background
  ctx.fillStyle = 'rgba(20, 14, 30, 0.78)';
  roundRect(ctx, STRIP.x - 16, STRIP.y - 10, 560, STRIP.height + 20, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.6)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, STRIP.x - 16, STRIP.y - 10, 560, STRIP.height + 20, 12);
  ctx.stroke();
  ctx.fillStyle = '#c9b896';
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText('INVENTORY', STRIP.x - 16, STRIP.y - 18);
  for (let i = 0; i < state.inventory.length; i++) {
    const item = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.kind, r.x + r.w / 2, r.y + r.h / 2 - 4, 44);
    ctx.fillStyle = '#f5e9c9';
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 6);
    ctx.textAlign = 'left';
  }
  // hint line
  if (state.message && state.time < state.messageUntil) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = `italic 14px ${FONT}`;
    ctx.fillText(state.message, STRIP.x + 560, STRIP.y + 30);
  } else {
    ctx.fillStyle = '#8a7d63';
    ctx.font = `italic 13px ${FONT}`;
    ctx.fillText('Click an item to select it, then click where to use it.', STRIP.x + 560, STRIP.y + 30);
  }
  // keyboard hint
  ctx.fillStyle = '#8a7d63';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Tab: next hotspot   Enter: use   1–4: select item   Esc: close', 18, 700);
}

export function drawEndScreen(ctx, state) {
  const won = state.scene === 'won';
  ctx.fillStyle = won ? 'rgba(20, 30, 12, 0.55)' : 'rgba(12, 8, 24, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffe9b0' : '#ff8a6a';
  ctx.font = `600 54px ${FONT}`;
  ctx.fillText(won ? 'THE LIGHT IS LIT' : 'NIGHT FELL', 640, 280);
  ctx.fillStyle = '#f5e9c9';
  ctx.font = `22px ${FONT}`;
  ctx.fillText(
    won
      ? 'The lamp burns over the water. Every ship tonight finds the shore.'
      : 'The dark came before the lamp. The ships will wait for another dawn.',
    640, 330,
  );
  ctx.font = `19px ${FONT}`;
  ctx.fillStyle = '#ffd76a';
  if (won) {
    const left = Math.max(0, Math.ceil(state.duskLeft));
    ctx.fillText(`Dusk to spare: ${left}s  •  Steps: ${state.steps}  •  Score: ${score(state)}`, 640, 380);
  } else {
    ctx.fillText('You had the key, the oil and the lamp — try again, faster.', 640, 380);
  }
  ctx.fillStyle = '#c9b896';
  ctx.font = `16px ${FONT}`;
  ctx.fillText('Press R to play again', 640, 440);
  ctx.textAlign = 'left';
}
