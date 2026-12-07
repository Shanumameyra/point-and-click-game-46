// Inventory: the strip at the bottom of the screen. Two objects at the
// start (a letter and a lantern); the key and the oil join as the puzzle
// is solved. Click an item to select it, click a hotspot to use it.

export const STRIP = { x: 340, y: 648, slot: 64, gap: 10, height: 58 };

export function slotRect(index) {
  return {
    x: STRIP.x + index * (STRIP.slot + STRIP.gap),
    y: STRIP.y,
    w: STRIP.slot,
    h: STRIP.height,
  };
}

export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function selectedItem(state) {
  if (!state.selected) return null;
  return state.inventory.find((it) => it.id === state.selected) ?? null;
}

// Draw one inventory object: a tiny painted icon, no image files.
export function drawItemIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'letter') {
    ctx.fillStyle = '#f3e6c0';
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-s * 0.42, -s * 0.3, s * 0.84, s * 0.6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.12); ctx.lineTo(s * 0.3, -s * 0.12);
    ctx.moveTo(-s * 0.3, s * 0.02); ctx.lineTo(s * 0.18, s * 0.02);
    ctx.moveTo(-s * 0.3, s * 0.16); ctx.lineTo(s * 0.05, s * 0.16);
    ctx.stroke();
    // torn corner
    ctx.fillStyle = '#f3e6c0';
    ctx.beginPath();
    ctx.moveTo(s * 0.42, -s * 0.3); ctx.lineTo(s * 0.2, -s * 0.3); ctx.lineTo(s * 0.42, -s * 0.08);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'lantern') {
    ctx.fillStyle = '#3a3f4a';
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-s * 0.22, -s * 0.34, s * 0.44, s * 0.68);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(0, -s * 0.42, s * 0.1, Math.PI, 0);
    ctx.stroke();
  } else if (kind === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.2, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, 0); ctx.lineTo(s * 0.38, 0);
    ctx.moveTo(s * 0.24, 0); ctx.lineTo(s * 0.24, s * 0.16);
    ctx.moveTo(s * 0.38, 0); ctx.lineTo(s * 0.38, s * 0.16);
    ctx.stroke();
  } else if (kind === 'oil') {
    ctx.fillStyle = '#7a5c2e';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.1, s * 0.26, s * 0.18);
    ctx.quadraticCurveTo(s * 0.2, s * 0.38, 0, s * 0.38);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.38, -s * 0.26, s * 0.18);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.1, 0, -s * 0.36);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.rect(-s * 0.08, -s * 0.46, s * 0.16, s * 0.14);
    ctx.fill();
  }
  ctx.restore();
}
