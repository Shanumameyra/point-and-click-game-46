// Mara, the lighthouse keeper: drawn by silhouette — a red coat, a dark
// shawl, a lantern in hand — so she reads at a glance even when the
// screenshot is shrunk to a contact sheet.

export function drawMara(ctx, state, time) {
  const m = state.mara;
  const bob = m.walking ? Math.abs(Math.sin(time * 9)) * 4 : Math.sin(time * 1.5) * 1.5;
  const x = m.x, groundY = m.y;
  const y = groundY - bob;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m.face, 1);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const legSwing = m.walking ? Math.sin(time * 9) * 8 : 0;

  // legs (dark boots + skirt)
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(-12 + legSwing, -34, 9, 34);
  ctx.fillRect(3 - legSwing, -34, 9, 34);
  // skirt
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.moveTo(-16, -58); ctx.lineTo(16, -58); ctx.lineTo(20, -28); ctx.lineTo(-20, -28);
  ctx.closePath(); ctx.fill();
  // red coat
  ctx.fillStyle = '#b8442f';
  ctx.beginPath();
  ctx.moveTo(-15, -96); ctx.lineTo(15, -96); ctx.lineTo(18, -56); ctx.lineTo(-18, -56);
  ctx.closePath(); ctx.fill();
  // coat trim
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(-15, -60, 30, 4);
  // arms
  ctx.strokeStyle = '#b8442f';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const armSwing = m.walking ? Math.sin(time * 9) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-13, -90); ctx.lineTo(-22 + armSwing, -62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, -90); ctx.lineTo(24 - armSwing, -66);
  ctx.stroke();
  // lantern in the right hand
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(18, -64, 12, 16);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(24, -56, 5, 0, Math.PI * 2); ctx.fill();
  // head + hair + shawl
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -108, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath(); ctx.arc(0, -112, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(-12, -112, 6, 18);
  ctx.fillStyle = '#2c2620';
  ctx.beginPath();
  ctx.moveTo(-14, -100); ctx.lineTo(14, -100); ctx.lineTo(20, -84); ctx.lineTo(-20, -84);
  ctx.closePath(); ctx.fill();
  // face: one eye visible in profile
  ctx.fillStyle = '#2c2620';
  ctx.beginPath(); ctx.arc(6, -108, 1.8, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}
