// Renderizador vectorial de personajes (estilo cartoon HD con contorno).
// Sistema de coordenadas: origen en los pies, eje Y hacia arriba.
import { shade, ellipse } from './canvas.js';
import { ANIMS, GAME_ANIMS, poseFor } from './poses.js';

const OL = '#241634';
const OLW = 4.5;

function limb(ctx, pts, w, color, shadeColor, side) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = OL;
  ctx.lineWidth = w + OLW * 1.6;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
  if (shadeColor) {
    ctx.save();
    ctx.translate(side * w * 0.24, 0);
    ctx.strokeStyle = shadeColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = w * 0.4;
    ctx.stroke();
    ctx.restore();
  }
}

function fillOutline(ctx, fill) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = OLW;
  ctx.strokeStyle = OL;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function textUp(ctx, txt, x, y, size, color) {
  ctx.save();
  ctx.scale(1, -1);
  ctx.font = `900 ${size}px "Lilita One", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = OL;
  ctx.strokeText(txt, x, -y);
  ctx.fillStyle = color;
  ctx.fillText(txt, x, -y);
  ctx.restore();
}

function star(ctx, x, y, r1, r2, n = 5, rot = Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = rot + (i * Math.PI) / n;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

// ---------------- piernas y calzado ----------------
function legGeom(def, pose, s) {
  const hipW = def.build.hip;
  const hipY = 80 - pose.crouch * 38 - pose.slide * 12 + pose.bob;
  const lift = s > 0 ? pose.lR : pose.lL;
  const out = s > 0 ? pose.oR : pose.oL;
  const hx = s * (hipW - 4);
  const footY0 = 9;
  let fx = hx + s * 2 + out;
  let fy = footY0 + lift * 54 * (1 - pose.crouch * 0.45);
  let kx = hx + s * (2 + pose.crouch * 13 + lift * 3) + out * 0.6;
  let ky = (hipY + footY0) / 2 + (lift * (hipY - 28 - (hipY + footY0) / 2));
  if (pose.slide > 0) {
    const k = pose.slide;
    fx = fx + (s * 24 - fx) * k;
    fy = fy + (16 - fy) * k;
    kx = kx + (s * 22 - kx) * k;
    ky = ky + (hipY - 4 - ky) * k;
  }
  return { hx, hy: hipY, kx, ky, fx, fy, lift, sole: lift > 0.42 || pose.slide > 0.5 };
}

function drawShoe(ctx, def, g, s, back) {
  const sh = def.shoes;
  ctx.save();
  ctx.translate(g.fx, g.fy);
  if (back && g.sole) {
    // suela vista desde atrás (pie levantado)
    ellipse(ctx, 0, 2, 11, 15);
    fillOutline(ctx, sh.sole);
    ctx.strokeStyle = shade(sh.sole, -0.25);
    ctx.lineWidth = 2;
    for (let i = -8; i <= 10; i += 5) {
      ctx.beginPath();
      ctx.moveTo(-7, i);
      ctx.lineTo(7, i);
      ctx.stroke();
    }
    ellipse(ctx, 0, 2, 11, 15);
    ctx.strokeStyle = sh.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (back) {
    // talón
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(12, -6);
    ctx.quadraticCurveTo(14, 8, 8, 12);
    ctx.lineTo(-8, 12);
    ctx.quadraticCurveTo(-14, 8, -12, -6);
    fillOutline(ctx, sh.color);
    ctx.fillStyle = sh.sole;
    ctx.fillRect(-12, -6, 24, 5);
    ctx.fillStyle = sh.accent;
    ctx.fillRect(-3, 0, 6, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-9, 6, 4, 4);
  } else {
    // vista frontal: puntera
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(13, -6);
    ctx.quadraticCurveTo(16, 6, 9, 11);
    ctx.lineTo(-9, 11);
    ctx.quadraticCurveTo(-16, 6, -13, -6);
    fillOutline(ctx, sh.color);
    ctx.fillStyle = sh.sole;
    ctx.fillRect(-13, -6, 26, 4.5);
    ctx.strokeStyle = sh.accent;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-5, 3 + i * 3);
      ctx.lineTo(5, 3 + i * 3);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLeg(ctx, def, pose, s, back) {
  const g = legGeom(def, pose, s);
  const pantsLong = def.bottom.style !== 'shorts';
  const thighC = def.bottom.color;
  const shinC = pantsLong ? def.bottom.color : def.skin;
  // contorno completo
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(g.hx, g.hy);
  ctx.lineTo(g.kx, g.ky);
  ctx.lineTo(g.fx, g.fy + 6);
  ctx.strokeStyle = OL;
  ctx.lineWidth = 15 + OLW * 1.6;
  ctx.stroke();
  limb(ctx, [g.kx, g.ky, g.fx, g.fy + 6], 13, shinC, shade(shinC, -0.25), -s);
  // calcetín
  if (!pantsLong || def.bottom.style === 'leggings') {
    const t = 0.78;
    limb(ctx, [g.kx + (g.fx - g.kx) * t, g.ky + (g.fy + 6 - g.ky) * t, g.fx, g.fy + 6], 13, def.socks);
  }
  limb(ctx, [g.hx, g.hy, g.kx, g.ky], 16, thighC, shade(thighC, -0.28), -s);
  if (def.bottom.style === 'shorts') {
    // dobladillo del short
    const mx = g.hx + (g.kx - g.hx) * 0.72;
    const my = g.hy + (g.ky - g.hy) * 0.72;
    ellipse(ctx, mx, my, 10, 4.5);
    fillOutline(ctx, shade(thighC, -0.15));
  }
  if (def.bottom.style === 'pants') {
    // pliegue de jean / jogger
    ctx.strokeStyle = shade(thighC, -0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(g.kx - 4, g.ky + 2);
    ctx.lineTo(g.kx + 4, g.ky - 1);
    ctx.stroke();
  }
  drawShoe(ctx, def, g, s, back);
}

// ---------------- brazos ----------------
function armGeom(def, pose, s) {
  const hipY = 80 - pose.crouch * 38 - pose.slide * 12 + pose.bob;
  const shY = hipY + 47 * pose.sy - pose.crouch * 3;
  const a = s > 0 ? pose.aR : pose.aL;
  const b = s > 0 ? pose.bR : pose.bL;
  const f = s > 0 ? pose.fR : pose.fL;
  const sx = s * (def.build.sh - 4) + pose.lean;
  const sy = shY - 6;
  const ex = sx + s * Math.sin(a) * 24;
  const ey = sy - Math.cos(a) * 24;
  const a2 = a + b;
  const hx = ex + s * Math.sin(a2) * 21 * f;
  const hy = ey - Math.cos(a2) * 21 * f;
  return { sx, sy, ex, ey, hx, hy };
}

function drawArm(ctx, def, pose, s) {
  const g = armGeom(def, pose, s);
  const longSleeve = def.top.style !== 'stripes';
  const sleeve = def.top.sleeve || def.top.color;
  const fore = longSleeve ? sleeve : def.skin;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(g.sx, g.sy);
  ctx.lineTo(g.ex, g.ey);
  ctx.lineTo(g.hx, g.hy);
  ctx.strokeStyle = OL;
  ctx.lineWidth = 13 + OLW * 1.6;
  ctx.stroke();
  limb(ctx, [g.ex, g.ey, g.hx, g.hy], 11.5, fore, shade(fore, -0.25), -s);
  limb(ctx, [g.sx, g.sy, g.ex, g.ey], 13, sleeve, shade(sleeve, -0.25), -s);
  if (!longSleeve) {
    ellipse(ctx, g.sx + (g.ex - g.sx) * 0.55, g.sy + (g.ey - g.sy) * 0.55, 8, 4);
    fillOutline(ctx, def.top.accent);
  } else {
    // puño
    const cx = g.ex + (g.hx - g.ex) * 0.82;
    const cy = g.ey + (g.hy - g.ey) * 0.82;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.6, 0, Math.PI * 2);
    ctx.fillStyle = def.top.style === 'tech' ? def.top.accent : shade(sleeve, -0.2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(g.hx, g.hy, 7.2, 0, Math.PI * 2);
  fillOutline(ctx, def.skin);
}

// ---------------- torso ----------------
function torsoPath(ctx, def, hipY, shY, lean) {
  const sw = def.build.sh, hw = def.build.hip;
  ctx.beginPath();
  ctx.moveTo(-hw - 3, hipY - 4);
  ctx.bezierCurveTo(-hw - 5, hipY + 18, -sw - 2 + lean, shY - 22, -sw + lean, shY - 8);
  ctx.quadraticCurveTo(-sw + 1 + lean, shY + 3, -sw + 10 + lean, shY + 4);
  ctx.lineTo(sw - 10 + lean, shY + 4);
  ctx.quadraticCurveTo(sw - 1 + lean, shY + 3, sw + lean, shY - 8);
  ctx.bezierCurveTo(sw + 2 + lean, shY - 22, hw + 5, hipY + 18, hw + 3, hipY - 4);
  ctx.quadraticCurveTo(0, hipY - 9, -hw - 3, hipY - 4);
  ctx.closePath();
}

function drawTorso(ctx, def, pose, back) {
  const hipY = 80 - pose.crouch * 38 - pose.slide * 12 + pose.bob;
  const shY = hipY + 47 * pose.sy - pose.crouch * 3;
  const lean = pose.lean;
  const hw = def.build.hip;
  const top = def.top;
  // cadera / short
  ctx.beginPath();
  ctx.moveTo(-hw - 6, hipY + 6);
  ctx.lineTo(hw + 6, hipY + 6);
  ctx.quadraticCurveTo(hw + 8, hipY - 14, hw - 2, hipY - 16);
  ctx.lineTo(-hw + 2, hipY - 16);
  ctx.quadraticCurveTo(-hw - 8, hipY - 14, -hw - 6, hipY + 6);
  fillOutline(ctx, def.bottom.color);
  if (back) {
    ctx.strokeStyle = shade(def.bottom.color, -0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, hipY + 2);
    ctx.lineTo(0, hipY - 12);
    ctx.stroke();
  }

  torsoPath(ctx, def, hipY, shY, lean);
  const grad = ctx.createLinearGradient(-def.build.sh, 0, def.build.sh, 0);
  grad.addColorStop(0, shade(top.color, 0.12));
  grad.addColorStop(0.55, top.color);
  grad.addColorStop(1, shade(top.color, -0.25));
  fillOutline(ctx, grad);

  ctx.save();
  torsoPath(ctx, def, hipY, shY, lean);
  ctx.clip();
  // dobladillo
  ctx.fillStyle = shade(top.color, -0.22);
  ctx.fillRect(-40, hipY - 10, 80, 9);

  if (top.style === 'stripes') {
    ctx.fillStyle = top.accent;
    for (let y = hipY + 4; y < shY; y += 11) ctx.fillRect(-40, y, 80, 5);
  }
  if (top.style === 'tech') {
    ctx.strokeStyle = top.accent;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = top.accent;
    ctx.shadowBlur = 6;
    for (let i = 0; i < 2; i++) {
      const y = hipY + 14 + i * 12;
      ctx.beginPath();
      ctx.moveTo(-16 + lean * 0.5, y);
      ctx.lineTo(lean * 0.5, y + 7);
      ctx.lineTo(16 + lean * 0.5, y);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }
  if (top.style === 'suit' && back) {
    ctx.strokeStyle = shade(top.color, -0.4);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lean * 0.6, hipY - 8); ctx.lineTo(lean * 0.6, hipY + 14); ctx.stroke();
    if (top.trim) {
      const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#ffffff'];
      for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-15 + lean, shY - 4 - i * 1.6, 30, 1.6); }
    }
  }
  if (top.style === 'aguayo') {
    const band = (y, h) => { const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#ff7a1a', '#7a5cff']; for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-40, y + i * (h / 5), 80, h / 5 + 0.5); } };
    band(hipY + 14, 12);
    band(shY - 12, 6);
  }
  if (top.style === 'police' || top.style === 'police2') {
    ctx.fillStyle = '#1d1d24';
    ctx.fillRect(-40, hipY - 4, 80, 6);
    ctx.fillStyle = '#c9a43a';
    ctx.fillRect(-4 + lean * 0.5, hipY - 4, 8, 6);
    if (top.style === 'police2') { ctx.fillStyle = top.accent; ctx.fillRect(-40, hipY + 16, 80, 6); ctx.fillRect(-40, shY - 14, 80, 4); }
  }
  if (top.style === 'jacket') {
    ctx.fillStyle = top.accent;
    ctx.fillRect(-40, hipY + 18, 80, 3.5);
  }
  if (top.style === 'vest') {
    // chaleco acolchado: costuras horizontales y brillo de cada "almohadilla"
    for (let y = hipY + 2; y < shY - 2; y += 9) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(-40, y + 2, 80, 3);
      ctx.strokeStyle = shade(top.color, -0.38); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(40, y); ctx.stroke();
    }
  }
  if (top.style === 'shirt' && back) {
    // canesú de la camisa
    ctx.strokeStyle = shade(top.color, -0.3); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-30 + lean, shY - 12); ctx.quadraticCurveTo(lean, shY - 16, 30 + lean, shY - 12); ctx.stroke();
  }
  if (!back) {
    if (top.style === 'suit') {
      // camisa blanca en V y solapas
      ctx.fillStyle = '#f7f7f2';
      ctx.beginPath(); ctx.moveTo(-11 + lean, shY + 4); ctx.lineTo(lean, shY - 22); ctx.lineTo(11 + lean, shY + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(top.color, -0.25);
      for (const s2 of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(s2 * 11 + lean, shY + 4); ctx.lineTo(s2 * 2 + lean, shY - 24); ctx.lineTo(s2 * 17 + lean, shY - 6); ctx.closePath(); ctx.fill();
      }
      if (top.trim) {
        // bordado de colores a lo largo del cuello y las solapas
        ctx.lineCap = 'butt';
        for (const s2 of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(s2 * 17 + lean, shY - 4); ctx.lineTo(s2 * 3 + lean, shY - 22); ctx.lineTo(s2 * 11 + lean, shY + 4);
          ctx.strokeStyle = '#b3122a'; ctx.lineWidth = 4.5; ctx.stroke();
          ctx.setLineDash([2.5, 2.5]);
          ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        // cuello de camisa abierto
        ctx.fillStyle = '#ffffff';
        for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s2 * 9 + lean, shY + 5); ctx.lineTo(s2 * 3 + lean, shY - 4); ctx.lineTo(s2 * 12 + lean, shY - 1); ctx.closePath(); ctx.fill(); }
      }
      ctx.fillStyle = shade(top.color, -0.45);
      ctx.beginPath(); ctx.arc(lean + 1, hipY + 6, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    if (top.style === 'vest') {
      // camisa celeste en V, cuello de la camisa y cierre del chaleco
      const sc = top.sleeve || '#bcd3ea';
      ctx.fillStyle = sc;
      ctx.beginPath(); ctx.moveTo(-12 + lean, shY + 4); ctx.lineTo(lean, shY - 16); ctx.lineTo(12 + lean, shY + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(sc, 0.25);
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s2 * 10 + lean, shY + 5); ctx.lineTo(s2 * 2 + lean, shY - 5); ctx.lineTo(s2 * 13 + lean, shY - 2); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = shade(top.color, -0.45); ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(lean * 0.6, hipY - 8); ctx.lineTo(lean, shY - 16); ctx.stroke();
      ctx.fillStyle = top.accent || '#e0e0e0';
      ctx.fillRect(lean - 1.5, shY - 22, 3, 6);
    }
    if (top.style === 'shirt') {
      // camisa: cuello con puntas, tapeta y botones
      ctx.fillStyle = shade(top.color, -0.12);
      ctx.beginPath(); ctx.moveTo(-8 + lean, shY + 4); ctx.lineTo(lean, shY - 9); ctx.lineTo(8 + lean, shY + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(top.color, 0.22);
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s2 * 9 + lean, shY + 5); ctx.lineTo(s2 * 1.5 + lean, shY - 7); ctx.lineTo(s2 * 14 + lean, shY - 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = shade(top.color, -0.35); ctx.stroke(); }
      ctx.strokeStyle = shade(top.color, -0.3); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lean * 0.6, hipY - 8); ctx.lineTo(lean, shY - 9); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(lean * (0.65 + k * 0.1) + 2.5, hipY + 6 + k * 11, 1.5, 0, Math.PI * 2); ctx.fill(); }
    }
    if (top.style === 'polo') {
      ctx.fillStyle = top.accent;
      ctx.beginPath(); ctx.moveTo(-9 + lean, shY + 4); ctx.lineTo(lean, shY - 8); ctx.lineTo(9 + lean, shY + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(top.color, -0.3);
      for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(lean, shY - 12 - k * 6, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }
    if (top.style === 'police' || top.style === 'police2') {
      ctx.fillStyle = shade(top.color, -0.2);
      ctx.fillRect(-16 + lean, shY - 20, 10, 8);
      ctx.fillRect(6 + lean, shY - 20, 10, 8);
      ctx.strokeStyle = shade(top.color, -0.45); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lean, hipY); ctx.lineTo(lean, shY + 4); ctx.stroke();
    }
    if (top.style === 'jacket' || top.style === 'tech') {
      ctx.strokeStyle = shade(top.color, -0.45);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lean * 0.6, hipY - 8);
      ctx.lineTo(lean, shY + 4);
      ctx.stroke();
    }
    if (top.style === 'hoodie') {
      ctx.beginPath();
      ctx.moveTo(-13, hipY - 2);
      ctx.lineTo(-10, hipY + 12);
      ctx.lineTo(10, hipY + 12);
      ctx.lineTo(13, hipY - 2);
      ctx.fillStyle = shade(top.color, -0.15);
      ctx.fill();
      ctx.strokeStyle = shade(top.color, -0.4);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.restore();

  // estampados
  const cy = (hipY + shY) / 2 + 2;
  if (back) {
    if (top.print === 'N' || top.print === 'M') textUp(ctx, top.print, lean * 0.6, cy, 24, top.accent);
    if (top.print === 'PATRULLA') textUp(ctx, 'PATRULLA', lean * 0.6, cy + 6, 11, top.accent);
    if (top.print === 'bolt') {
      ctx.beginPath();
      const x = lean * 0.6;
      ctx.moveTo(x + 3, cy + 14);
      ctx.lineTo(x - 8, cy - 1);
      ctx.lineTo(x - 1, cy - 1);
      ctx.lineTo(x - 4, cy - 14);
      ctx.lineTo(x + 8, cy + 3);
      ctx.lineTo(x + 1, cy + 3);
      ctx.closePath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.fillStyle = shade(top.accent, 0.1);
      ctx.fill();
    }
    if (top.print === 'star') {
      star(ctx, lean * 0.6, cy, 12, 5.5);
      ctx.lineWidth = 3;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.fillStyle = top.accent;
      ctx.fill();
    }
    if (top.style === 'hoodie') {
      // capucha apoyada en la espalda
      ellipse(ctx, lean, shY - 6, 16, 10);
      fillOutline(ctx, shade(top.color, -0.18));
      ellipse(ctx, lean, shY - 4, 10, 5.5);
      ctx.fillStyle = shade(top.color, -0.4);
      ctx.fill();
    }
  } else {
    if (top.style === 'hoodie') {
      // cordones
      ctx.strokeStyle = top.accent;
      ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 5 + lean, shY + 1);
        ctx.lineTo(s * 6 + lean, shY - 16);
        ctx.stroke();
      }
    }
    if (top.print === 'star') {
      star(ctx, 10 + lean, cy + 6, 6, 2.8);
      ctx.fillStyle = top.accent;
      ctx.fill();
    }
    if (top.style === 'police' || top.style === 'police2') {
      star(ctx, 10 + lean, cy + 8, 5.5, 2.5);
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = OL; ctx.stroke();
    }
    if (top.style === 'tech') {
      ctx.beginPath();
      ctx.arc(lean, cy + 6, 5, 0, Math.PI * 2);
      ctx.fillStyle = top.accent;
      ctx.shadowColor = top.accent;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  return { hipY, shY };
}

// ---------------- cabeza y pelo ----------------
function hairBlob(ctx, cx, cy, r, color) {
  ellipse(ctx, cx, cy + 2, r + 2.5, r + 3);
  const g = ctx.createRadialGradient(cx - 8, cy + 14, 2, cx, cy, r + 6);
  g.addColorStop(0, shade(color, 0.25));
  g.addColorStop(1, shade(color, -0.2));
  fillOutline(ctx, g);
}

function strands(ctx, cx, cy, r, color) {
  ctx.strokeStyle = shade(color, -0.35);
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 5, cy + r);
    ctx.quadraticCurveTo(cx + i * 9, cy + 4, cx + i * 7, cy - r * 0.7);
    ctx.stroke();
  }
  ctx.strokeStyle = shade(color, 0.4);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx - 4, cy + 6, r - 6, Math.PI * 0.55, Math.PI * 0.85);
  ctx.stroke();
}

function ponytail(ctx, cx, cy, hair, swing, front) {
  const c = hair.color;
  ctx.beginPath();
  if (!front) {
    ctx.moveTo(cx - 7, cy + 8);
    ctx.quadraticCurveTo(cx - 14 + swing * 4, cy - 14, cx + swing * 11, cy - 40);
    ctx.quadraticCurveTo(cx + 14 + swing * 4, cy - 14, cx + 7, cy + 8);
  } else {
    ctx.moveTo(cx + 14, cy + 20);
    ctx.quadraticCurveTo(cx + 36 + swing * 3, cy + 10, cx + 30 + swing * 6, cy - 26);
    ctx.quadraticCurveTo(cx + 22, cy - 2, cx + 16, cy + 8);
  }
  ctx.closePath();
  fillOutline(ctx, c);
  ctx.strokeStyle = shade(c, 0.35);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (!front) {
    ctx.moveTo(cx - 2, cy + 2);
    ctx.quadraticCurveTo(cx - 5 + swing * 3, cy - 14, cx + swing * 8, cy - 30);
  } else {
    ctx.moveTo(cx + 20, cy + 14);
    ctx.quadraticCurveTo(cx + 30, cy + 4, cx + 28 + swing * 5, cy - 16);
  }
  ctx.stroke();
  ellipse(ctx, front ? cx + 16 : cx, front ? cy + 14 : cy + 8, 5.5, 4);
  fillOutline(ctx, hair.tie);
}

function spikes(ctx, cx, cy, r, color, front) {
  ctx.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (-0.12 + (1.24 * i) / n);
    const rr = i % 2 ? r + 1 : r + 13;
    const x = cx + Math.cos(a) * rr;
    const y = cy + 2 + Math.sin(a) * rr;
    ctx[i ? 'lineTo' : 'moveTo'](x, y);
  }
  if (front) {
    ctx.lineTo(cx - r + 2, cy + 4);
    ctx.lineTo(cx - 12, cy + 9);
    ctx.lineTo(cx - 8, cy + 3);
    ctx.lineTo(cx - 2, cy + 10);
    ctx.lineTo(cx + 4, cy + 4);
    ctx.lineTo(cx + 10, cy + 11);
    ctx.lineTo(cx + r - 2, cy + 5);
  } else {
    ctx.lineTo(cx - r - 2, cy - 8);
    ctx.lineTo(cx - r + 6, cy - 16);
    ctx.lineTo(cx, cy - 20);
    ctx.lineTo(cx + r - 6, cy - 16);
    ctx.lineTo(cx + r + 2, cy - 8);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, cy + r + 12, cx, cy - r);
  g.addColorStop(0, shade(color, 0.3));
  g.addColorStop(1, shade(color, -0.2));
  fillOutline(ctx, g);
  ctx.strokeStyle = shade(color, 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 14);
  ctx.lineTo(cx - 4, cy + 24);
  ctx.moveTo(cx + 4, cy + 16);
  ctx.lineTo(cx + 9, cy + 26);
  ctx.stroke();
}

function puff(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.moveTo(x + Math.cos(a) * r * 0.8 + r * 0.32, y + Math.sin(a) * r * 0.8);
    ctx.arc(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.32, 0, Math.PI * 2);
  }
  ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  ctx.lineWidth = OLW * 1.4;
  ctx.strokeStyle = OL;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y + r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = shade(color, 0.18);
  ctx.fill();
}

function drawHead(ctx, def, pose, shY, back, acc) {
  const lean = pose.lean;
  const r = 24;
  const nx = lean * 1.1;
  const hair = def.hair;
  ctx.save();
  ctx.translate(nx, shY + 2);
  ctx.rotate(pose.head);
  const cx = 0, cy = 27;

  // cabello trasero (vista frontal)
  if (!back) {
    if (hair.style === 'long') {
      ctx.beginPath();
      ctx.moveTo(cx - r - 3, cy + 6);
      ctx.quadraticCurveTo(cx - r - 8, cy - 30, cx - r + 2 + pose.hair * 2, cy - 46);
      ctx.lineTo(cx + r - 2 + pose.hair * 2, cy - 46);
      ctx.quadraticCurveTo(cx + r + 8, cy - 30, cx + r + 3, cy + 6);
      ctx.closePath();
      fillOutline(ctx, shade(hair.color, -0.1));
    }
    if (hair.style === 'wavy') {
      ctx.beginPath();
      ctx.moveTo(cx - r - 4, cy + 6);
      ctx.bezierCurveTo(cx - r - 7, cy - 6, cx - r - 2, cy - 12, cx - r + 3, cy - 17);
      ctx.quadraticCurveTo(cx, cy - 22, cx + r - 3, cy - 17);
      ctx.bezierCurveTo(cx + r + 2, cy - 12, cx + r + 7, cy - 6, cx + r + 4, cy + 6);
      ctx.closePath();
      fillOutline(ctx, shade(hair.color, -0.12));
    }
    if (hair.style === 'ponytail') ponytail(ctx, cx, cy, hair, pose.hair, true);
    if (hair.style === 'puffs') {
      puff(ctx, cx - 21, cy + 18, 15, hair.color);
      puff(ctx, cx + 21, cy + 18, 15, hair.color);
    }
    if (acc.ears === 'headphones') drawHeadphonesBand(ctx, cx, cy, r);
  }

  // cuello
  ctx.lineCap = 'round';
  limb(ctx, [0, -6, 0, 6], 12, def.skin);
  // orejas
  for (const s of [-1, 1]) {
    ellipse(ctx, cx + s * (r - 1), cy - 1, 6, 8);
    fillOutline(ctx, def.skin);
  }
  // cabeza
  ellipse(ctx, cx, cy - (def.face && def.face.long ? def.face.long / 2 : 0), r * (def.face && def.face.wide ? def.face.wide : 1), r + 1 + (def.face && def.face.long ? def.face.long : 0));
  const sg = ctx.createRadialGradient(cx - 7, cy + 8, 3, cx, cy, r + 4);
  sg.addColorStop(0, shade(def.skin, 0.12));
  sg.addColorStop(1, shade(def.skin, -0.15));
  fillOutline(ctx, sg);

  if (back) {
    if (hair.style === 'ponytail') { hairBlob(ctx, cx, cy, r, hair.color); strands(ctx, cx, cy, r, hair.color); ponytail(ctx, cx, cy, hair, pose.hair, false); }
    if (hair.style === 'spiky') { hairBlob(ctx, cx, cy, r - 1, hair.color); spikes(ctx, cx, cy, r, hair.color, false); }
    if (hair.style === 'puffs') {
      hairBlob(ctx, cx, cy, r - 1, hair.color);
      strands(ctx, cx, cy, r - 2, hair.color);
      puff(ctx, cx - 21, cy + 18, 15, hair.color);
      puff(ctx, cx + 21, cy + 18, 15, hair.color);
      for (const s of [-1, 1]) { ellipse(ctx, cx + s * 14, cy + 12, 4, 4); fillOutline(ctx, hair.tie); }
    }
    if (hair.style === 'beanie') {
      hairBlob(ctx, cx, cy - 2, r - 2, hair.color);
      drawBeanie(ctx, cx, cy, r, hair.tie);
    }
    if (hair.style === 'long') {
      hairBlob(ctx, cx, cy, r, hair.color);
      ctx.beginPath();
      ctx.moveTo(cx - r - 2, cy + 4);
      ctx.quadraticCurveTo(cx - r - 6, cy - 28, cx - r + 4 + pose.hair * 3, cy - 48);
      ctx.quadraticCurveTo(cx + pose.hair * 3, cy - 42, cx + r - 4 + pose.hair * 3, cy - 48);
      ctx.quadraticCurveTo(cx + r + 6, cy - 28, cx + r + 2, cy + 4);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      strands(ctx, cx, cy - 18, r, hair.color);
      ellipse(ctx, cx, cy - 10, 6, 3.5);
      fillOutline(ctx, hair.tie);
    }
    if (hair.style === 'bob') {
      hairBlob(ctx, cx, cy, r, hair.color);
      ctx.beginPath();
      ctx.moveTo(cx - r - 3, cy + 6);
      ctx.lineTo(cx - r - 2, cy - 15);
      ctx.lineTo(cx + r + 2, cy - 15);
      ctx.lineTo(cx + r + 3, cy + 6);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      strands(ctx, cx, cy - 4, r, hair.color);
    }
    if (hair.style === 'evo') {
      // pelo negro abundante que cubre la nuca
      ellipse(ctx, cx, cy + 4, r + 4.5, r + 5);
      fillOutline(ctx, hair.color);
      ctx.beginPath();
      ctx.moveTo(cx - r - 4, cy + 6);
      ctx.lineTo(cx - r - 3, cy - 12);
      ctx.quadraticCurveTo(cx, cy - 17, cx + r + 3, cy - 12);
      ctx.lineTo(cx + r + 4, cy + 6);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      strands(ctx, cx, cy + 2, r + 2, '#2a2a33');
    }
    if (hair.style === 'pompadour') {
      // corto atrás, volumen arriba, nuca despejada
      ellipse(ctx, cx, cy + 5, r + 1, r);
      fillOutline(ctx, hair.color);
      ctx.strokeStyle = shade(hair.color, 0.35); ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6, cy + r + 3); ctx.quadraticCurveTo(cx + k * 8, cy + 6, cx + k * 6, cy - 6); ctx.stroke(); }
    }
    if (hair.style === 'slick') { hairBlob(ctx, cx, cy, r - 1, hair.color); strands(ctx, cx, cy + 2, r - 3, hair.color); }
    if (hair.style === 'side') {
      // corto, nuca rebajada y canas en los costados
      ellipse(ctx, cx, cy + 5, r + 1.5, r + 0.5);
      fillOutline(ctx, hair.color);
      if (hair.gray) { ctx.fillStyle = hair.gray; for (const s2 of [-1, 1]) { ellipse(ctx, cx + s2 * (r - 2), cy + 2, 4, 7); ctx.fill(); } }
      ctx.strokeStyle = shade(hair.color, 0.4); ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6, cy - r + 6); ctx.quadraticCurveTo(cx + k * 8, cy + 6, cx + k * 5, cy + r); ctx.stroke(); }
    }
    if (hair.style === 'wavy') {
      // melena ondulada peinada hacia atrás hasta el cuello
      ctx.beginPath();
      ctx.moveTo(cx - r - 5, cy + 8);
      ctx.bezierCurveTo(cx - r - 6, cy + r + 14, cx + r + 6, cy + r + 14, cx + r + 5, cy + 8);
      ctx.bezierCurveTo(cx + r + 9, cy - 8, cx + r + 2, cy - 16, cx + r - 3, cy - 22);
      for (let k = 3; k >= -3; k--) ctx.quadraticCurveTo(cx + k * 7 + 3.5, cy - 30, cx + k * 7 - 3.5, cy - 22);
      ctx.bezierCurveTo(cx - r - 2, cy - 16, cx - r - 9, cy - 8, cx - r - 5, cy + 8);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      ctx.strokeStyle = shade(hair.color, 0.35); ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 7, cy + r + 4); ctx.bezierCurveTo(cx + k * 9 + 4, cy + 6, cx + k * 7 - 4, cy - 8, cx + k * 8, cy - 22); ctx.stroke(); }
    }
    if (hair.style === 'chullo') { hairBlob(ctx, cx, cy - 2, r - 2, hair.color); drawChullo(ctx, cx, cy, r, hair.tie, true, pose.hair); }
    if (hair.style === 'braids') { hairBlob(ctx, cx, cy, r, hair.color); strands(ctx, cx, cy, r, hair.color); for (const s2 of [-1, 1]) drawBraid(ctx, cx + s2 * 12, cy - 4, hair, pose.hair); }
    if (hair.style === 'bun') { hairBlob(ctx, cx, cy, r - 1, hair.color); strands(ctx, cx, cy, r - 2, hair.color); ellipse(ctx, cx, cy + 8, 11, 9); fillOutline(ctx, hair.color); ellipse(ctx, cx, cy + 1, 7, 2.5); fillOutline(ctx, hair.tie); }
  } else {
    drawFace(ctx, def, pose, cx, cy, r);
    // flequillos
    if (hair.style === 'spiky') spikes(ctx, cx, cy, r, hair.color, true);
    else if (hair.style === 'evo') {
      // volumen arriba, raya al costado y flequillo que barre la frente
      ctx.beginPath();
      ctx.moveTo(cx - r - 5, cy - 4);
      ctx.bezierCurveTo(cx - r - 9, cy + r + 20, cx + r + 9, cy + r + 20, cx + r + 5, cy - 4);
      ctx.lineTo(cx + r - 1, cy - 2);
      ctx.lineTo(cx + r - 2, cy + 9);
      ctx.quadraticCurveTo(cx + 6, cy + 9, cx - 6, cy + 13);
      ctx.quadraticCurveTo(cx - 14, cy + 16, cx - r + 1, cy + 9);
      ctx.lineTo(cx - r - 1, cy - 2);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      // brillo suave y mechones que caen hacia la derecha desde la raya
      ctx.strokeStyle = 'rgba(120,130,160,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 9, cy + r + 5); ctx.quadraticCurveTo(cx - 10, cy + r - 2, cx - 11, cy + 16); ctx.stroke();
      for (const k of [-3, 4, 11]) { ctx.beginPath(); ctx.moveTo(cx - 8, cy + r + 4); ctx.quadraticCurveTo(cx + k, cy + 20, cx + k + 9, cy + 11); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ellipse(ctx, cx + 8, cy + r + 2, 9, 3.5); ctx.fill();
    } else if (hair.style === 'pompadour') {
      // peinado hacia atrás con volumen y entradas en las sienes
      ctx.beginPath();
      ctx.moveTo(cx - r - 2, cy + 2);
      ctx.lineTo(cx - r + 1, cy + 14);
      ctx.quadraticCurveTo(cx - r + 4, cy + 22, cx - 12, cy + 18);
      ctx.quadraticCurveTo(cx, cy + 22, cx + 12, cy + 18);
      ctx.quadraticCurveTo(cx + r - 4, cy + 22, cx + r - 1, cy + 14);
      ctx.lineTo(cx + r + 2, cy + 2);
      ctx.bezierCurveTo(cx + r + 8, cy + r + 22, cx - r - 8, cy + r + 22, cx - r - 2, cy + 2);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      ctx.strokeStyle = 'rgba(150,140,130,0.4)'; ctx.lineWidth = 1.6;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 7, cy + 21); ctx.quadraticCurveTo(cx + k * 9, cy + r + 4, cx + k * 6, cy + r + 8); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ellipse(ctx, cx - 5, cy + r + 8, 8, 3); ctx.fill();
    } else if (hair.style === 'side') {
      // pelo corto con raya al costado izquierdo y canas en las sienes
      ctx.beginPath();
      ctx.moveTo(cx - r - 1, cy + 2);
      ctx.bezierCurveTo(cx - r - 5, cy + r + 13, cx + r + 5, cy + r + 13, cx + r + 1, cy + 2);
      ctx.lineTo(cx + r - 2, cy + 10);
      ctx.quadraticCurveTo(cx + 6, cy + 13, cx - 4, cy + 18);
      ctx.lineTo(cx - 9, cy + r - 1);
      ctx.quadraticCurveTo(cx - 14, cy + 16, cx - r + 2, cy + 10);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      if (hair.gray) { ctx.fillStyle = hair.gray; for (const s2 of [-1, 1]) { ellipse(ctx, cx + s2 * (r - 1), cy + 8, 2, 3.6); ctx.fill(); } }
      ctx.strokeStyle = 'rgba(170,160,150,0.45)'; ctx.lineWidth = 1.8;
      for (const k of [0, 7, 14]) { ctx.beginPath(); ctx.moveTo(cx - 8, cy + r + 1); ctx.quadraticCurveTo(cx + k - 2, cy + r + 3, cx + k + 6, cy + 14 + k * 0.3); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ellipse(ctx, cx + 6, cy + r + 4, 9, 3); ctx.fill();
    } else if (hair.style === 'wavy') {
      // volumen peinado hacia atrás, entradas y ondas que tapan las orejas
      ctx.beginPath();
      ctx.moveTo(cx - r - 3, cy - 8);
      ctx.bezierCurveTo(cx - r - 9, cy + r + 18, cx + r + 9, cy + r + 18, cx + r + 3, cy - 8);
      ctx.quadraticCurveTo(cx + r + 3, cy - 6, cx + r - 1, cy + 4);
      ctx.quadraticCurveTo(cx + r - 5, cy + 14, cx + 13, cy + 20);
      ctx.quadraticCurveTo(cx + 4, cy + 17, cx - 2, cy + 22);
      ctx.quadraticCurveTo(cx - 10, cy + 17, cx - 15, cy + 20);
      ctx.quadraticCurveTo(cx - r + 5, cy + 14, cx - r + 3, cy + 4);
      ctx.quadraticCurveTo(cx - r - 3, cy - 6, cx - r - 3, cy - 8);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      ctx.strokeStyle = shade(hair.color, 0.45); ctx.lineWidth = 2;
      for (const k of [-13, -4, 5, 13]) { ctx.beginPath(); ctx.moveTo(cx + k * 0.7, cy + 21); ctx.bezierCurveTo(cx + k + 4, cy + 25, cx + k - 3, cy + 28, cx + k * 0.9, cy + r + 5); ctx.stroke(); }
      for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s2 * (r + 2), cy + 10); ctx.quadraticCurveTo(cx + s2 * (r + 5), cy + 2, cx + s2 * (r + 1), cy - 5); ctx.stroke(); }
      if (hair.gray) { ctx.fillStyle = hair.gray; ctx.globalAlpha = 0.5; for (const s2 of [-1, 1]) { ellipse(ctx, cx + s2 * (r - 1), cy + 8, 2.5, 5); ctx.fill(); } ctx.globalAlpha = 1; }
    } else if (hair.style === 'bob') {
      for (const s2 of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s2 * (r + 3), cy + 8);
        ctx.lineTo(cx + s2 * (r + 4), cy - 13);
        ctx.lineTo(cx + s2 * (r - 5), cy - 13);
        ctx.lineTo(cx + s2 * (r - 4), cy + 6);
        ctx.closePath();
        fillOutline(ctx, hair.color);
      }
      ctx.beginPath();
      ctx.moveTo(cx - r - 3, cy + 2);
      ctx.bezierCurveTo(cx - r - 4, cy + r + 8, cx + r + 4, cy + r + 8, cx + r + 3, cy + 2);
      ctx.lineTo(cx + r - 2, cy + 12);
      ctx.lineTo(cx - r + 2, cy + 12);
      ctx.closePath();
      fillOutline(ctx, hair.color);
      ctx.strokeStyle = shade(hair.color, 0.45); ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 7, cy + r + 2); ctx.lineTo(cx + k * 7.5, cy + 13); ctx.stroke(); }
    } else if (hair.style === 'chullo') {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + 6); ctx.quadraticCurveTo(cx, cy + 14, cx + r, cy + 6); ctx.lineTo(cx + r, cy + 12); ctx.lineTo(cx - r, cy + 12); ctx.closePath();
      fillOutline(ctx, hair.color);
      drawChullo(ctx, cx, cy, r, hair.tie, false, pose.hair);
    } else if (hair.style === 'beanie') {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * (r - 2), cy + 8);
        ctx.quadraticCurveTo(cx + s * (r + 4), cy - 4, cx + s * (r - 6), cy - 6);
        ctx.closePath();
        fillOutline(ctx, hair.color);
      }
      drawBeanie(ctx, cx, cy, r, hair.tie);
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - r - 2, cy - 2);
      ctx.bezierCurveTo(cx - r - 4, cy + r + 6, cx + r + 4, cy + r + 6, cx + r + 2, cy - 2);
      if (hair.style === 'puffs') {
        ctx.quadraticCurveTo(cx + r - 4, cy + 14, cx, cy + 15);
        ctx.quadraticCurveTo(cx - r + 4, cy + 14, cx - r - 2, cy - 2);
      } else {
        ctx.lineTo(cx + r - 4, cy + 6);
        ctx.quadraticCurveTo(cx + 10, cy + 6, cx + 4, cy + 13);
        ctx.quadraticCurveTo(cx - 6, cy + 4, cx - 14, cy + 10);
        ctx.quadraticCurveTo(cx - r + 2, cy + 6, cx - r - 2, cy - 2);
      }
      ctx.closePath();
      const g = ctx.createLinearGradient(cx, cy + r, cx, cy);
      g.addColorStop(0, shade(hair.color, 0.25));
      g.addColorStop(1, shade(hair.color, -0.15));
      fillOutline(ctx, g);
      ctx.strokeStyle = shade(hair.color, 0.5);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx - 2, cy + 6, r - 4, Math.PI * 0.25, Math.PI * 0.6);
      ctx.stroke();
      if (hair.style === 'puffs') {
        for (const s of [-1, 1]) { ellipse(ctx, cx + s * 14, cy + 15, 4, 4); fillOutline(ctx, hair.tie); }
      }
      if (hair.style === 'braids') for (const s2 of [-1, 1]) drawBraid(ctx, cx + s2 * (r - 1), cy - 6, hair, pose.hair * 0.3);
      if (hair.style === 'bun') { ellipse(ctx, cx, cy + r + 6, 10, 8); fillOutline(ctx, hair.color); }
    }
  }
  if (def.headgear === 'policecap') drawPoliceCap(ctx, cx, cy, r, back);

  // accesorios de cabeza
  if (acc.ears === 'headphones') drawHeadphones(ctx, cx, cy, r, back);
  if (acc.head === 'cap') drawCap(ctx, cx, cy, r, back);
  if (acc.head === 'crown') drawCrown(ctx, cx, cy, r);
  ctx.restore();
}

function drawBeanie(ctx, cx, cy, r, color) {
  ctx.beginPath();
  ctx.moveTo(cx - r - 3, cy + 4);
  ctx.bezierCurveTo(cx - r - 3, cy + r + 18, cx + r + 3, cy + r + 18, cx + r + 3, cy + 4);
  ctx.closePath();
  fillOutline(ctx, color);
  ctx.strokeStyle = shade(color, -0.25);
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 7, cy + 10);
    ctx.lineTo(cx + i * 6, cy + r + 4);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - r - 4, cy + 1);
  ctx.lineTo(cx + r + 4, cy + 1);
  ctx.lineTo(cx + r + 4, cy + 11);
  ctx.lineTo(cx - r - 4, cy + 11);
  ctx.closePath();
  fillOutline(ctx, shade(color, -0.15));
  ctx.beginPath();
  ctx.arc(cx, cy + r + 15, 7, 0, Math.PI * 2);
  fillOutline(ctx, '#fff4e0');
}

function drawChullo(ctx, cx, cy, r, color, back, swing) {
  const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#ffffff', '#7a5cff'];
  ctx.beginPath();
  ctx.moveTo(cx - r - 3, cy + 4);
  ctx.bezierCurveTo(cx - r - 3, cy + r + 18, cx + r + 3, cy + r + 18, cx + r + 3, cy + 4);
  ctx.closePath();
  fillOutline(ctx, color);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(cx - r - 4, cy + 6 + i * 6, (r + 4) * 2, 3); }
  ctx.restore();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * (r + 2), cy + 6);
    ctx.lineTo(cx + s * (r + 1), cy - 12);
    ctx.lineTo(cx + s * (r - 9), cy + 4);
    ctx.closePath();
    fillOutline(ctx, color);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + s * (r + 1), cy - 12); ctx.lineTo(cx + s * (r + 1) + swing * 2, cy - 22); ctx.stroke();
    ellipse(ctx, cx + s * (r + 1) + swing * 2, cy - 23, 3, 3); fillOutline(ctx, '#e63946');
  }
  ctx.beginPath(); ctx.arc(cx, cy + r + 15, 6, 0, Math.PI * 2); fillOutline(ctx, '#ffd23f');
}

function drawBraid(ctx, x, y, hair, swing) {
  for (let i = 0; i < 6; i++) {
    ellipse(ctx, x + swing * i * 1.2, y - i * 7, 5.5 - i * 0.3, 5);
    fillOutline(ctx, hair.color);
  }
  ellipse(ctx, x + swing * 7, y - 43, 4, 3); fillOutline(ctx, hair.tie);
  ctx.strokeStyle = hair.tie; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + swing * 7, y - 45); ctx.lineTo(x + swing * 9, y - 52); ctx.stroke();
}

function drawPoliceCap(ctx, cx, cy, r, back) {
  ctx.beginPath();
  ctx.moveTo(cx - r - 3, cy + 8);
  ctx.bezierCurveTo(cx - r - 6, cy + r + 14, cx + r + 6, cy + r + 14, cx + r + 3, cy + 8);
  ctx.closePath();
  fillOutline(ctx, '#3e4a28');
  ctx.beginPath(); ctx.rect(cx - r - 3, cy + 6, (r + 3) * 2, 7); fillOutline(ctx, '#1d1d24');
  if (!back) {
    ellipse(ctx, cx, cy + 5, r + 2, 5); fillOutline(ctx, '#1d1d24');
    star(ctx, cx, cy + r + 2, 6, 2.6);
    ctx.fillStyle = '#ffd23f'; ctx.fill();
  }
}

function drawHeadphonesBand(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy + 2, r + 6, Math.PI * 0.05, Math.PI * 0.95);
  ctx.lineWidth = 10;
  ctx.strokeStyle = OL;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#5b4bd6';
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffa726';
  ctx.stroke();
  // orejas de gato
  for (const s of [-1, 1]) {
    const bx = cx + s * 13, by = cy + r + 4;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by);
    ctx.lineTo(bx + s * 3, by + 15);
    ctx.lineTo(bx + 7, by);
    ctx.closePath();
    fillOutline(ctx, '#ffa726');
    ctx.beginPath();
    ctx.moveTo(bx - 3.5, by + 2);
    ctx.lineTo(bx + s * 2, by + 10);
    ctx.lineTo(bx + 3.5, by + 2);
    ctx.closePath();
    ctx.fillStyle = '#1d1d24';
    ctx.fill();
  }
}

function drawHeadphones(ctx, cx, cy, r, back) {
  if (back) drawHeadphonesBand(ctx, cx, cy, r);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(cx + s * (r + 1) - 8, cy - 11, 16, 22, 7);
    fillOutline(ctx, '#5b4bd6');
    ctx.beginPath();
    ctx.roundRect(cx + s * (r + 1) - 5.5, cy - 8, 11, 16, 5);
    ctx.fillStyle = '#ffa726';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + s * (r + 1), cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#c77dff';
    ctx.shadowColor = '#c77dff';
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function drawCap(ctx, cx, cy, r, back) {
  ctx.beginPath();
  ctx.moveTo(cx - r - 2, cy + 6);
  ctx.bezierCurveTo(cx - r - 2, cy + r + 14, cx + r + 2, cy + r + 14, cx + r + 2, cy + 6);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  g.addColorStop(0, '#a5d56f');
  g.addColorStop(1, '#6a9f3c');
  fillOutline(ctx, g);
  // costuras de los gajos y franja blanca
  ctx.strokeStyle = 'rgba(40,80,20,0.45)';
  ctx.lineWidth = 1.5;
  for (const x of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(cx + x * 1.6, cy + 8);
    ctx.quadraticCurveTo(cx + x, cy + r + 4, cx, cy + r + 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - r - 1, cy + 6, (r + 1) * 2, 3);
  ctx.beginPath();
  ctx.arc(cx, cy + r + 9, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#6a9f3c';
  ctx.fill();
  if (back) {
    // visera hacia atrás con la abertura del ajustador
    ellipse(ctx, cx, cy + 6, r - 2, 7);
    fillOutline(ctx, '#8cc152');
    ctx.beginPath();
    ctx.roundRect(cx - 8, cy + 9, 16, 6, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(cx - 9, cy + 8, 18, 8, 4);
    ctx.fillStyle = '#4f7a2a';
    ctx.fill();
  }
}

function drawCrown(ctx, cx, cy, r) {
  const y = cy + r - 2;
  ctx.beginPath();
  ctx.moveTo(cx - 17, y);
  ctx.lineTo(cx - 21, y + 18);
  ctx.lineTo(cx - 10, y + 9);
  ctx.lineTo(cx, y + 24);
  ctx.lineTo(cx + 10, y + 9);
  ctx.lineTo(cx + 21, y + 18);
  ctx.lineTo(cx + 17, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + 24);
  g.addColorStop(0, '#c98a06');
  g.addColorStop(1, '#ffe066');
  fillOutline(ctx, g);
  // gemas azules en forma de rombo
  for (const [x, h] of [[-10, 5], [0, 7], [10, 5]]) {
    ctx.beginPath();
    ctx.moveTo(cx + x, y + 3);
    ctx.lineTo(cx + x + 3.5, y + 3 + h / 2);
    ctx.lineTo(cx + x, y + 3 + h);
    ctx.lineTo(cx + x - 3.5, y + 3 + h / 2);
    ctx.closePath();
    ctx.fillStyle = '#2f7fff';
    ctx.shadowColor = '#7fd4ff';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#e8f6ff';
    ctx.stroke();
  }
  // cristales de sal/hielo
  ctx.fillStyle = 'rgba(220,245,255,0.95)';
  for (const [x, yy] of [[-21, 19], [0, 25], [21, 19]]) {
    ctx.beginPath(); ctx.moveTo(cx + x, y + yy + 4); ctx.lineTo(cx + x + 2, y + yy); ctx.lineTo(cx + x, y + yy - 2); ctx.lineTo(cx + x - 2, y + yy); ctx.closePath(); ctx.fill();
  }
}

function drawFace(ctx, def, pose, cx, cy, r) {
  const F = def.face || {};
  const expr = F.expr && pose.expr === 'smile' ? F.expr : pose.expr;
  // mejillas
  ctx.fillStyle = def.blush;
  ctx.globalAlpha = 0.45;
  for (const s of [-1, 1]) { ellipse(ctx, cx + s * 14, cy - 7, 5.5, 3.2); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (def.freckles) {
    ctx.fillStyle = shade(def.skin, -0.35);
    for (const [x, y] of [[-15, -3], [-12, -5], [-17, -6], [15, -3], [12, -5], [17, -6]]) {
      ctx.beginPath(); ctx.arc(cx + x, cy + y, 1, 0, Math.PI * 2); ctx.fill();
    }
  }
  // ojos
  for (const s of [-1, 1]) {
    const ex = cx + s * 9, ey = cy + 1;
    if (pose.blink > 0.5) {
      ctx.strokeStyle = OL;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex - 5, ey);
      ctx.quadraticCurveTo(ex, ey - 3, ex + 5, ey);
      ctx.stroke();
      continue;
    }
    if (expr === 'grin') {
      ctx.strokeStyle = OL;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex - 5.5, ey - 1);
      ctx.quadraticCurveTo(ex, ey + 6, ex + 5.5, ey - 1);
      ctx.stroke();
      continue;
    }
    if (F.eyes === 'narrow') {
      // ojos rasgados con párpado marcado
      ellipse(ctx, ex, ey - 1, 5.4, 3.6);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + s * 0.4, ey - 1.2, 3, 0, Math.PI * 2); ctx.fillStyle = '#1a0f0a'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 1.2, ey + 0.2, 1, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = OL; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ex - 6, ey + 2.2); ctx.quadraticCurveTo(ex, ey + 4.5, ex + 6, ey + 2.2); ctx.stroke();
      continue;
    }
    ellipse(ctx, ex, ey, 5.6, 7.2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex + s * 0.6, ey - 1, 4.3, 0, Math.PI * 2);
    ctx.fillStyle = def.eyes;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + s * 0.6, ey - 1, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#120a1c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 1.8, ey + 1.6, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    // pestañas
    ctx.strokeStyle = OL;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, ey, 6.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // cejas
  ctx.strokeStyle = shade(def.hair.color === '#d9d2ff' ? '#8a7fc4' : def.hair.color, -0.25);
  ctx.lineWidth = def.face && def.face.brows === 'thick' ? 4.2 : 2.8;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 4.5, cy + 11);
    ctx.quadraticCurveTo(cx + s * 9, cy + 14, cx + s * 14, cy + 11.5);
    ctx.stroke();
  }
  // nariz
  ctx.strokeStyle = shade(def.skin, -0.35);
  ctx.lineWidth = 2;
  if (F.nose === 'wide') {
    ctx.fillStyle = shade(def.skin, -0.08);
    ellipse(ctx, cx, cy - 4, 6, 4.2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 5); ctx.quadraticCurveTo(cx, cy - 9, cx + 6, cy - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 1, cy + 4); ctx.lineTo(cx - 2, cy - 2); ctx.stroke();
  }
  if (F.lines) {
    // líneas de expresión (risa)
    ctx.lineWidth = 1.6;
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s2 * 8, cy - 5); ctx.quadraticCurveTo(cx + s2 * 12, cy - 10, cx + s2 * 10, cy - 14); ctx.stroke(); }
    ctx.lineWidth = 2;
  }
  ctx.beginPath();
  ctx.moveTo(cx - 2, cy - 5);
  ctx.quadraticCurveTo(cx, cy - 7, cx + 2, cy - 5);
  ctx.stroke();
  // boca
  if (expr === 'grin') {
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 9);
    ctx.quadraticCurveTo(cx, cy - 22, cx + 8, cy - 9);
    ctx.closePath();
    fillOutline(ctx, '#7a1530');
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 9, cy - 12, 18, 4);
    ctx.fillStyle = '#ff6f8f';
    ellipse(ctx, cx, cy - 18, 5, 3.5);
    ctx.fill();
    ctx.restore();
  } else if (expr === 'neutral') {
    ctx.fillStyle = shade(def.skin, -0.3);
    ellipse(ctx, cx, cy - 12, 7, 2.2); ctx.fill();
    ctx.strokeStyle = OL;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 11);
    ctx.quadraticCurveTo(cx, cy - 13.5, cx + 7, cy - 11);
    ctx.stroke();
  } else {
    ctx.strokeStyle = OL;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 10);
    ctx.quadraticCurveTo(cx, cy - 16, cx + 6, cy - 10);
    ctx.stroke();
  }
}

// ---------------- accesorios de espalda ----------------
function drawBackAccessory(ctx, def, pose, hipY, shY, back, phase) {
  const sw = def.build.sh;
  const lean = pose.lean;
  if (pose.accBack === 'backpack' || phase.backpack) {
    if (back) {
      const x0 = -sw + 8 + lean, w = (sw - 8) * 2, h = shY - hipY - 6;
      ctx.beginPath();
      ctx.roundRect(x0, hipY + 4, w, h, 8);
      fillOutline(ctx, '#26262e');
      // motivo de máscara colorida en el centro
      const mx = lean, my = hipY + h * 0.38;
      ctx.beginPath(); ctx.ellipse(mx, my, w * 0.24, h * 0.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ff9f1c'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(mx, my + 1, w * 0.13, h * 0.11, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe14d'; ctx.fill();
      ctx.fillStyle = '#2ec27e';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + s * w * 0.12, my + h * 0.12); ctx.lineTo(mx + s * w * 0.26, my + h * 0.3); ctx.lineTo(mx + s * w * 0.2, my + h * 0.1); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#e63946';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(mx + s * w * 0.08, my + 2, 1.8, 0, Math.PI * 2); ctx.fill(); }
      // tapa de aguayo
      const fy = hipY + 4 + h * 0.62, fh = h * 0.38;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x0 - 1, fy, w + 2, fh, 7); ctx.clip();
      const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#ff7a1a', '#1d1530', '#2ec27e'];
      for (let i = 0; i < 8; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x0 - 1, fy + (i * fh) / 8, w + 2, fh / 8 + 0.5); }
      ctx.restore();
      ctx.beginPath(); ctx.roundRect(x0 - 1, fy, w + 2, fh, 7);
      ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
      // hebillas
      ctx.fillStyle = '#c9ccd4';
      for (const s of [-1, 1]) ctx.fillRect(lean + s * w * 0.28 - 2, fy - 4, 4, 6);
    } else {
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#26262e';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * (sw - 9) + lean, shY + 2);
        ctx.lineTo(s * (sw - 11) + lean * 0.5, hipY + 8);
        ctx.stroke();
      }
    }
  }
}

function drawCape(ctx, def, pose, hipY, shY, back) {
  // poncho altiplánico granate con franjas finas y flecos
  const sw = def.build.sh;
  const lean = pose.lean;
  const w = pose.hair;
  const bottom = Math.max(18, hipY - 22 + pose.slide * 10);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-sw + 2 + lean, shY + 2);
    ctx.lineTo(sw - 2 + lean, shY + 2);
    ctx.quadraticCurveTo(sw + 14 + w * 4, (shY + bottom) / 2, sw + 12 + w * 7, bottom);
    ctx.lineTo(-sw - 12 + w * 7, bottom);
    ctx.quadraticCurveTo(-sw - 14 + w * 4, (shY + bottom) / 2, -sw + 2 + lean, shY + 2);
    ctx.closePath();
  };
  path();
  const g = ctx.createLinearGradient(-sw, 0, sw, 0);
  g.addColorStop(0, back ? '#9c2f45' : '#6e1c2c');
  g.addColorStop(1, back ? '#7a1f33' : '#561322');
  fillOutline(ctx, g);
  ctx.save();
  path();
  ctx.clip();
  const stripes = ['#ffd23f', '#2e8b57', '#ffd23f', '#e8a33d'];
  let k = 0;
  for (let y = bottom + 3; y < shY; y += 5) {
    ctx.fillStyle = stripes[k++ % stripes.length];
    ctx.globalAlpha = back ? 0.85 : 0.5;
    ctx.fillRect(-sw - 20, y, (sw + 20) * 2, 1.2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // flecos
  ctx.strokeStyle = back ? '#3d1018' : '#2b0a10';
  ctx.lineWidth = 1.6;
  for (let x = -sw - 10; x <= sw + 10; x += 3) {
    const xx = x + w * 7;
    ctx.beginPath(); ctx.moveTo(xx, bottom); ctx.lineTo(xx + w * 1.5, bottom - 5); ctx.stroke();
  }
}

/**
 * Dibuja un personaje completo. El contexto debe estar trasladado a los pies.
 * @param {number} k escala (1 = 1 px por unidad de diseño)
 */
export function drawCharacter(ctx, def, pose, acc = {}, k = 1) {
  const back = pose.view === 'back';
  ctx.save();
  ctx.scale(k, -k);
  if (pose.fall) {
    ctx.translate(0, -pose.fall * 6);
    ctx.scale(1 + pose.fall * 0.12, 1 - pose.fall * 0.62);
  }
  ctx.translate(0, pose.y);
  ctx.rotate(-pose.rot);

  const hipY = 80 - pose.crouch * 38 - pose.slide * 12 + pose.bob;
  const shY = hipY + 47 * pose.sy - pose.crouch * 3;

  if (!back && acc.back === 'cape') drawCape(ctx, def, pose, hipY, shY, false);

  // piernas: la más levantada se dibuja encima (más cerca de la cámara)
  const order = pose.lL > pose.lR ? [1, -1] : [-1, 1];
  for (const s of order) drawLeg(ctx, def, pose, s, back);

  // brazos detrás del torso (vista trasera: brazo que va hacia adelante)
  const armsBehind = back ? [-1, 1].filter((s) => (s > 0 ? pose.swR : pose.swL) > 0.25) : [];
  for (const s of armsBehind) drawArm(ctx, def, pose, s);

  drawTorso(ctx, def, pose, back);
  drawBackAccessory(ctx, def, { ...pose, accBack: acc.back }, hipY, shY, back, {});
  if (def.pack && !acc.back && back) {
    ctx.beginPath();
    ctx.roundRect(-11 + pose.lean, hipY + 14, 22, 24, 6);
    fillOutline(ctx, '#ff7a1a');
    ctx.beginPath();
    ctx.roundRect(-8 + pose.lean, hipY + 26, 16, 10, 4);
    fillOutline(ctx, '#ffd23f');
  }

  for (const s of [-1, 1]) if (!armsBehind.includes(s)) drawArm(ctx, def, pose, s);

  drawHead(ctx, def, pose, shY, back, acc);
  if (back && acc.back === 'cape') drawCape(ctx, def, pose, hipY, shY, true);
  ctx.restore();
}

// ---------------- horneado a spritesheet ----------------
export const FRAME_W = 168;
export const FRAME_H = 216;
export const FEET_Y = 206;
export const BAKE_RES = 1.35;

/** Hornea todas las animaciones jugables en un único canvas tipo atlas */
export function bakeCharacterSheet(def, acc) {
  const fw = Math.round(FRAME_W * BAKE_RES);
  const fh = Math.round(FRAME_H * BAKE_RES);
  const total = GAME_ANIMS.reduce((n, a) => n + ANIMS[a].frames, 0);
  const cols = 14;
  const rows = Math.ceil(total / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * fw;
  canvas.height = rows * fh;
  const ctx = canvas.getContext('2d');
  const frames = [];
  let i = 0;
  for (const name of GAME_ANIMS) {
    const a = ANIMS[name];
    for (let f = 0; f < a.frames; f++) {
      const t = a.loop ? f / a.frames : f / Math.max(1, a.frames - 1);
      const pose = poseFor(name, t);
      const x = (i % cols) * fw;
      const y = Math.floor(i / cols) * fh;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, fw, fh);
      ctx.clip();
      ctx.translate(x + fw / 2, y + FEET_Y * BAKE_RES);
      drawCharacter(ctx, def, pose, acc, BAKE_RES);
      ctx.restore();
      frames.push({ name: `${name}_${f}`, x, y, w: fw, h: fh });
      i++;
    }
  }
  return { canvas, frames, fw, fh };
}
