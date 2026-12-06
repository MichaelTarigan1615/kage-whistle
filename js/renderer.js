// js/renderer.js — Rendering 2D Hutan Pagi (Berkabut), Hutan Siang Terik, dan Rimba Malam Endless

import { WORLD_H, GROUND_Y } from './levels.js';

export function renderWorld(ctx, canvas, state, cam, activeWhistleZone) {
  const w = canvas.width;
  const h = canvas.height;
  const cfg = state.worldConfig;
  if (cfg.isCave) {
    renderCaveWorld(ctx, canvas, state, cam, activeWhistleZone);
    return;
  }
  const isNight = Boolean(cfg.isNight);
  const isMorning = cfg.timeOfDay === 'morning';
  const isNoon = cfg.timeOfDay === 'noon';
  const isEndless = Boolean(cfg.isEndless);

  const viewLeft = cam.x - 160;
  const viewRight = cam.x + cam.viewW + 160;
  const drawW = viewRight - viewLeft;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Screen shake halus saat energi kritis di Mode Survival
  if (state.mode === 'playing' && !isNight && state.energy < 30) {
    const danger = (30 - state.energy) / 30;
    const mag = (1.5 + danger * 5.0) * (state.shadowSource === 'none' ? 1.0 : 0.45);
    ctx.translate(Math.sin(state.time * 52) * mag, Math.cos(state.time * 61) * mag);
  }

  ctx.translate(0, cam.offsetY);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-cam.x, 0);

  // 1. Langit (mengikuti rentang kamera agar mulus di Endless Adventure)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, cfg.skyTop);
  skyGrad.addColorStop(0.55, cfg.skyMid);
  skyGrad.addColorStop(1, cfg.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(viewLeft, 0, drawW, WORLD_H);

  // 2. Langit Malam (Bintang + Bulan Sabit) vs Matahari Pagi / Siang Terik
  if (isNight) {
    // Bintang procedural yang terus ada di sepanjang dunia endless
    const startCell = Math.floor(viewLeft / 120) - 1;
    const endCell = Math.ceil(viewRight / 120) + 1;
    for (let c = startCell; c <= endCell; c++) {
      for (let k = 0; k < 3; k++) {
        const s = Math.sin((c * 31 + k * 17) * 12.9898) * 43758.5453;
        const frac = s - Math.floor(s);
        const s2 = Math.sin((c * 19 + k * 43) * 78.233) * 43758.5453;
        const frac2 = s2 - Math.floor(s2);
        const sx = c * 120 + frac * 115;
        const sy = 20 + frac2 * 260;
        const sr = 1.0 + (k % 3) * 0.6;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(state.time * 2.1 + c + k));
        ctx.fillStyle = `rgba(226, 232, 240, ${tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const moonX = cam.x + cam.viewW * 0.78;
    const moonY = 92;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 240);
    moonGlow.addColorStop(0, 'rgba(226, 232, 240, 0.34)');
    moonGlow.addColorStop(0.45, 'rgba(125, 211, 252, 0.13)');
    moonGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 240, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cfg.moonColor || '#e2e8f0';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cfg.skyTop;
    ctx.beginPath();
    ctx.arc(moonX + 10, moonY - 6, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sunX = cam.x + cam.viewW * 0.5 - Math.sin(state.sunAngle) * Math.min(540, cam.viewW * 0.42);
    const sunY = isMorning ? 102 : 66;
    const sunRadius = isMorning ? 24 : 30;
    const glowRadius = isMorning ? 420 : 540;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, glowRadius);
    if (isNoon) {
      sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.96)');
      sunGlow.addColorStop(0.26, 'rgba(250, 204, 21, 0.40)');
      sunGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    } else {
      sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.78)');
      sunGlow.addColorStop(0.24, 'rgba(253, 224, 71, 0.22)');
      sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    }
    ctx.fillStyle = sunGlow;
    ctx.fillRect(viewLeft, 0, drawW, GROUND_Y);

    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fillStyle = cfg.sunColor;
    ctx.fill();

    // Warm sunlit wash (stronger at scorching noon, softer at dawn)
    const sunWash = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sunWash.addColorStop(0, isNoon ? 'rgba(253, 224, 71, 0.14)' : 'rgba(254, 249, 195, 0.05)');
    sunWash.addColorStop(1, isNoon ? 'rgba(251, 191, 36, 0.24)' : 'rgba(209, 250, 229, 0.10)');
    ctx.fillStyle = sunWash;
    ctx.fillRect(viewLeft, 0, drawW, GROUND_Y);
  }

  // 3. Siluet Pegunungan & Pepohonan Jauh (mendukung Endless x negatif/positif)
  const ridgeStep = 120;
  const rStart = Math.floor(viewLeft / ridgeStep) * ridgeStep - ridgeStep;
  const rEnd = Math.ceil(viewRight / ridgeStep) * ridgeStep + ridgeStep;

  ctx.fillStyle = isNight ? 'rgba(6, 15, 28, 0.48)' : 'rgba(8, 22, 32, 0.30)';
  ctx.beginPath();
  ctx.moveTo(rStart, GROUND_Y);
  for (let bx = rStart; bx <= rEnd; bx += ridgeStep) {
    const ridgeY = GROUND_Y - 175 - Math.sin(bx * 0.008 + 1) * 48;
    ctx.lineTo(bx, ridgeY);
  }
  ctx.lineTo(rEnd, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const pineStep = 58;
  const pStart = Math.floor(viewLeft / pineStep) * pineStep - pineStep;
  const pEnd = Math.ceil(viewRight / pineStep) * pineStep + pineStep;
  ctx.fillStyle = isNight ? 'rgba(4, 12, 22, 0.65)' : 'rgba(7, 22, 30, 0.48)';
  ctx.beginPath();
  ctx.moveTo(pStart, GROUND_Y);
  for (let bx = pStart; bx <= pEnd; bx += pineStep) {
    const peakH = 110 + Math.sin(bx * 0.042) * 34 + Math.cos(bx * 0.019) * 20;
    ctx.lineTo(bx + 29, GROUND_Y - peakH);
    ctx.lineTo(bx + 58, GROUND_Y - 40);
  }
  ctx.lineTo(pEnd, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const mistGrad = ctx.createLinearGradient(0, GROUND_Y - 150, 0, GROUND_Y);
  mistGrad.addColorStop(0, 'rgba(255,255,255,0)');
  mistGrad.addColorStop(1, cfg.mistColor);
  ctx.fillStyle = mistGrad;
  ctx.fillRect(viewLeft, GROUND_Y - 150, drawW, 150);

  // 4. Koridor Bayangan Dinamis (Mode Survival Pagi & Siang)
  if (!isNight) {
    for (const c of state.clouds) drawCastShadowCorridor(ctx, state.sunAngle, c.x, c.y + 10, c.rx * 0.92, isNoon ? 0.78 : 0.68);
    for (const t of state.trees) drawCastShadowCorridor(ctx, state.sunAngle, t.x, t.canopyY, t.rx * 0.92, isNoon ? 0.84 : 0.74);
  }

  // 5. Kabut Pagi Berterbangan (khusus Zona Pagi Lv 1-3 + Homescreen/Lobby)
  if (isMorning && state.fogBands.length > 0) {
    for (const fg of state.fogBands) {
      const fogGrad = ctx.createRadialGradient(fg.x, fg.y, 10, fg.x, fg.y, fg.rx);
      fogGrad.addColorStop(0, `rgba(224, 247, 250, ${fg.alpha})`);
      fogGrad.addColorStop(1, 'rgba(224, 247, 250, 0)');
      ctx.fillStyle = fogGrad;
      ctx.beginPath();
      ctx.ellipse(fg.x, fg.y, fg.rx, fg.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Kunang-kunang (Endless-aware)
  if (isEndless) {
    const fStart = Math.floor(viewLeft / 180) - 1;
    const fEnd = Math.ceil(viewRight / 180) + 1;
    for (let fc = fStart; fc <= fEnd; fc++) {
      for (let k = 0; k < 2; k++) {
        const seed = fc * 13 + k * 7;
        const fx = fc * 180 + ((seed * 41 + state.time * (12 + k * 6)) % 180 + 180) % 180;
        const fy = 260 + (((Math.abs(seed * 73) % 340)) + Math.sin(state.time * 2 + seed) * 18);
        const alpha = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(state.time * 2.8 + seed));
        ctx.fillStyle = `rgba(125, 211, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    for (const f of state.fireflies) {
      const fx = (f.x + state.time * f.speed) % state.worldW;
      const fy = f.y + Math.sin(state.time * 2 + f.phase) * 16;
      const alpha = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(state.time * 2.8 + f.phase));
      ctx.fillStyle = `rgba(167, 243, 208, ${alpha})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 7. Pohon & Awan
  for (const t of state.trees) {
    if (t.x + t.rx + 40 < viewLeft || t.x - t.rx - 40 > viewRight) continue;
    drawTree(ctx, state.time, t, isNight);
  }
  for (const c of state.clouds) drawCloud(ctx, c, isNight);

  // 8. Tanah Hutan & Rumput Bergoyang (Endless-aware)
  const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
  floorGrad.addColorStop(0, isNight ? '#0a1d24' : '#0f2620');
  floorGrad.addColorStop(1, '#050d0c');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(viewLeft, GROUND_Y, drawW, WORLD_H - GROUND_Y + 420);

  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.24)' : 'rgba(52, 211, 153, 0.26)';
  ctx.lineWidth = 1.6;
  if (isEndless) {
    const gStart = Math.floor(viewLeft / 16) * 16;
    const gEnd = Math.ceil(viewRight / 16) * 16;
    for (let gx = gStart; gx <= gEnd; gx += 16) {
      const gh = 10 + (Math.abs(gx) % 5) * 4;
      const bend = Math.sin(state.time * 2.2 + gx * 0.05) * 4;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 1);
      ctx.quadraticCurveTo(gx + bend * 0.5, GROUND_Y - gh * 0.6, gx + bend, GROUND_Y - gh);
      ctx.stroke();
    }
  } else {
    for (const g of state.grass) {
      const bend = Math.sin(state.time * 2.2 + g.phase) * 4;
      ctx.beginPath();
      ctx.moveTo(g.x, GROUND_Y + 1);
      ctx.quadraticCurveTo(g.x + bend * 0.5, GROUND_Y - g.h * 0.6, g.x + bend, GROUND_Y - g.h);
      ctx.stroke();
    }
  }

  // 9. Batu Berlumut
  for (const r of state.rocks) {
    if (r.x + r.w < viewLeft || r.x > viewRight) continue;
    drawMossyRock(ctx, r, isNight);
  }

  // 10. Gema Orbs (hanya di Mode Survival)
  if (!isNight) {
    for (const orb of state.orbs) {
      if (orb.collected) continue;
      const bob = Math.sin(state.time * 3.8 + orb.x) * 5;
      const og = ctx.createRadialGradient(orb.x, orb.y + bob, 2, orb.x, orb.y + bob, 24);
      og.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
      og.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
      og.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y + bob, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x, orb.y + bob, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#f0f9ff';
      ctx.fill();
    }
  }

  // 11. Portal Hutan (Mode Survival saja)
  if (!isNight && state.portal) {
    const pr = state.portal;
    const pulse = Math.sin(state.time * 3.2) * 5;
    const portGrad = ctx.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, pr.r + 28 + pulse);
    portGrad.addColorStop(0, '#d1fae5');
    portGrad.addColorStop(0.45, 'rgba(16, 185, 129, 0.72)');
    portGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = portGrad;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r + 28 + pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.r - 5, 0, Math.PI * 2);
    ctx.fillStyle = '#041215';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#34d399';
    ctx.stroke();
  }

  // 12. Karakter Roh Bayangan ("Kage")
  if (state.mode !== 'home' && state.mode !== 'level_select') {
    const p = state.player;
    const inSafeShadow = isNight || state.shadowSource !== 'none';
    const idleBob = Math.abs(p.vy) < 5 ? Math.sin(state.time * 4) * 2.5 : 0;

    for (let i = 0; i < p.trail.length; i++) {
      const t = p.trail[i];
      const alpha = (i / p.trail.length) * 0.34;
      const rad = p.r * (0.38 + (i / p.trail.length) * 0.56);
      ctx.beginPath();
      ctx.arc(t.x, t.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = inSafeShadow ? `rgba(56, 189, 248, ${alpha})` : `rgba(251, 191, 36, ${alpha})`;
      ctx.fill();
    }

    if (activeWhistleZone !== 'none') {
      const rippleR = p.r + 12 + ((state.time * 54) % 28);
      ctx.beginPath();
      ctx.arc(p.x, p.y + idleBob, rippleR, 0, Math.PI * 2);
      ctx.strokeStyle = activeWhistleZone === 'lift' ? 'rgba(129, 140, 248, 0.82)' : 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const dir = p.facing;
    const chevX = p.x + dir * (p.r + 13);
    ctx.beginPath();
    ctx.moveTo(chevX - dir * 5, p.y + idleBob - 6);
    ctx.lineTo(chevX + dir * 5, p.y + idleBob);
    ctx.lineTo(chevX - dir * 5, p.y + idleBob + 6);
    ctx.strokeStyle = inSafeShadow ? 'rgba(52, 211, 153, 0.88)' : 'rgba(251, 191, 36, 0.92)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(p.x, p.y + idleBob, p.r, 0, Math.PI * 2);
    ctx.fillStyle = '#020617';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = isNight ? '#38bdf8' : (inSafeShadow ? '#34d399' : '#f59e0b');
    ctx.stroke();

    const eyeOffset = dir * 5.5;
    const ex1 = p.x + eyeOffset - 3.5;
    const ex2 = p.x + eyeOffset + 4.5;
    const ey = p.y + idleBob - 2;
    if (inSafeShadow) {
      ctx.fillStyle = isNight ? '#bae6fd' : '#d1fae5';
      ctx.beginPath();
      ctx.arc(ex1, ey, 2.8, 0, Math.PI * 2);
      ctx.arc(ex2, ey, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = state.energy < 30 ? '#fca5a5' : '#fef08a';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ex1 - 2.6, ey - 2.2);
      ctx.lineTo(ex1 + 1.4, ey);
      ctx.lineTo(ex1 - 2.6, ey + 2.2);
      ctx.moveTo(ex2 + 2.6, ey - 2.2);
      ctx.lineTo(ex2 - 1.4, ey);
      ctx.lineTo(ex2 + 2.6, ey + 2.2);
      ctx.stroke();
    }
  }

  // 13. Partikel
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // 14. Vignette Bahaya Sinar Matahari (Mode Survival saja)
  if (state.mode === 'playing' && !isNight && (state.shadowSource === 'none' || state.energy < 30)) {
    const criticalFactor = state.energy < 30 ? (30 - state.energy) / 30 : 0;
    const pulse = 0.5 + 0.5 * Math.sin(state.time * (criticalFactor > 0 ? 8.5 : 3.5));
    const edgeAlpha = criticalFactor > 0
      ? 0.24 + criticalFactor * 0.36 + pulse * 0.14
      : 0.14 + pulse * 0.06;
    const maxDim = Math.max(w, h);
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, maxDim * 0.22, w * 0.5, h * 0.5, maxDim * 0.62);
    vig.addColorStop(0, 'rgba(251, 146, 60, 0)');
    vig.addColorStop(0.7, `rgba(245, 158, 11, ${edgeAlpha * 0.45})`);
    vig.addColorStop(1, `rgba(234, 88, 12, ${edgeAlpha})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawCastShadowCorridor(ctx, sunAngle, cx, cy, rx, opacity) {
  const slope = Math.tan(sunAngle);
  const dy = GROUND_Y - cy;
  const dx = dy * slope;

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx + rx + dx, GROUND_Y);
  ctx.lineTo(cx - rx + dx, GROUND_Y);
  ctx.closePath();

  const grad = ctx.createLinearGradient(cx, cy, cx + dx, GROUND_Y);
  grad.addColorStop(0, `rgba(5, 11, 20, ${opacity * 0.42})`);
  grad.addColorStop(0.65, `rgba(4, 10, 18, ${opacity * 0.78})`);
  grad.addColorStop(1, `rgba(3, 8, 16, ${opacity})`);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.fillRect(cx - rx + dx, GROUND_Y - 4, rx * 2, 4);
}

function drawCloud(ctx, c, isNight) {
  ctx.save();
  const puffs = [
    { ox: 0, oy: -4, r: c.ry * 1.15 },
    { ox: -c.rx * 0.36, oy: 2, r: c.ry * 0.92 },
    { ox: c.rx * 0.36, oy: 2, r: c.ry * 0.94 },
    { ox: -c.rx * 0.66, oy: 8, r: c.ry * 0.68 },
    { ox: c.rx * 0.66, oy: 8, r: c.ry * 0.68 }
  ];

  ctx.fillStyle = isNight ? 'rgba(148, 163, 184, 0.12)' : 'rgba(226, 232, 240, 0.22)';
  ctx.beginPath();
  for (const pf of puffs) {
    ctx.moveTo(c.x + pf.ox + pf.r + 5, c.y + pf.oy);
    ctx.arc(c.x + pf.ox, c.y + pf.oy, pf.r + 5, 0, Math.PI * 2);
  }
  ctx.fill();

  const cg = ctx.createLinearGradient(c.x, c.y - c.ry * 1.2, c.x, c.y + c.ry);
  if (isNight) {
    cg.addColorStop(0, 'rgba(148, 163, 184, 0.42)');
    cg.addColorStop(1, 'rgba(51, 65, 85, 0.30)');
  } else {
    cg.addColorStop(0, 'rgba(241, 245, 249, 0.92)');
    cg.addColorStop(0.65, 'rgba(203, 213, 225, 0.85)');
    cg.addColorStop(1, 'rgba(100, 116, 139, 0.72)');
  }
  ctx.fillStyle = cg;
  ctx.beginPath();
  for (const pf of puffs) {
    ctx.moveTo(c.x + pf.ox + pf.r, c.y + pf.oy);
    ctx.arc(c.x + pf.ox, c.y + pf.oy, pf.r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx, time, t, isNight) {
  const sway = Math.sin(time * 1.3 + t.seed) * 3;
  const baseW = t.trunkW * 1.35;
  const topW = t.trunkW * 0.62;

  const trunkGrad = ctx.createLinearGradient(t.x - baseW / 2, 0, t.x + baseW / 2, 0);
  trunkGrad.addColorStop(0, isNight ? '#11161e' : '#1c1411');
  trunkGrad.addColorStop(0.45, isNight ? '#1e2633' : '#34241d');
  trunkGrad.addColorStop(1, isNight ? '#0c1017' : '#140e0c');
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.moveTo(t.x - baseW / 2, GROUND_Y + 4);
  ctx.lineTo(t.x - topW / 2 + sway * 0.3, t.canopyY + 12);
  ctx.lineTo(t.x + topW / 2 + sway * 0.3, t.canopyY + 12);
  ctx.lineTo(t.x + baseW / 2, GROUND_Y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isNight ? '#161e29' : '#241813';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x, t.canopyY + 58);
  ctx.lineTo(t.x - t.rx * 0.38 + sway * 0.5, t.canopyY + 14);
  ctx.moveTo(t.x, t.canopyY + 46);
  ctx.lineTo(t.x + t.rx * 0.36 + sway * 0.5, t.canopyY + 10);
  ctx.stroke();

  const cx = t.x + sway;
  const cy = t.canopyY;
  const palette = isNight
    ? ['#08202c', '#0b2a38', '#0f394a', '#164d61', '#1f647a']
    : ['#0b2e26', '#0e3a2f', '#134e3e', '#1b6650', '#277d62'];
  const clusters = [
    { ox: -t.rx * 0.52, oy: 12, r: t.ry * 0.66, col: palette[0] },
    { ox: t.rx * 0.52, oy: 12, r: t.ry * 0.66, col: palette[0] },
    { ox: 0, oy: 16, r: t.ry * 0.78, col: palette[1] },
    { ox: -t.rx * 0.32, oy: -6, r: t.ry * 0.68, col: palette[2] },
    { ox: t.rx * 0.32, oy: -4, r: t.ry * 0.68, col: palette[2] },
    { ox: 0, oy: -18, r: t.ry * 0.72, col: palette[3] },
    { ox: -t.rx * 0.14, oy: -28, r: t.ry * 0.48, col: palette[4] }
  ];
  for (const cl of clusters) {
    ctx.fillStyle = cl.col;
    ctx.beginPath();
    ctx.arc(cx + cl.ox, cy + cl.oy, cl.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMossyRock(ctx, r, isNight) {
  ctx.save();
  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  grad.addColorStop(0, isNight ? '#2c3d52' : '#3e4c5e');
  grad.addColorStop(1, isNight ? '#111926' : '#1a2230');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(r.x + 2, r.y + r.h);
  ctx.quadraticCurveTo(r.x - 4, r.y + r.h * 0.35, r.x + r.w * 0.22, r.y + 4);
  ctx.quadraticCurveTo(r.x + r.w * 0.52, r.y - 6, r.x + r.w * 0.82, r.y + 6);
  ctx.quadraticCurveTo(r.x + r.w + 4, r.y + r.h * 0.4, r.x + r.w - 2, r.y + r.h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isNight ? '#14585c' : '#1b6b46';
  ctx.beginPath();
  ctx.moveTo(r.x + r.w * 0.14, r.y + 16);
  ctx.quadraticCurveTo(r.x + r.w * 0.24, r.y + 2, r.x + r.w * 0.52, r.y - 2);
  ctx.quadraticCurveTo(r.x + r.w * 0.80, r.y + 3, r.x + r.w * 0.88, r.y + 16);
  ctx.quadraticCurveTo(r.x + r.w * 0.52, r.y + 10, r.x + r.w * 0.14, r.y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}


// =========================================================
// RENDERER MODE CAVE (v4.1): Gua Gelap, Jurang, Platform, Updraft, Kelelawar, Stalaktit, Kristal & Nyawa Acak
// =========================================================
function renderCaveWorld(ctx, canvas, state, cam, activeWhistleZone) {
  const w = canvas.width;
  const h = canvas.height;
  const viewLeft = cam.x - 160;
  const viewRight = cam.x + cam.viewW + 160;
  const drawW = viewRight - viewLeft;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Screen shake ringan saat baru terkena jebakan
  if (state.invulnTimer > 1.35) {
    const mag = 4.5 * ((state.invulnTimer - 1.35) / 0.3);
    ctx.translate(Math.sin(state.time * 60) * mag, Math.cos(state.time * 54) * mag);
  }

  ctx.translate(0, cam.offsetY);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-cam.x, 0);

  // 1. Latar Gua Gelap & Suram
  const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  bgGrad.addColorStop(0, '#05070c');
  bgGrad.addColorStop(0.45, '#0d111c');
  bgGrad.addColorStop(1, '#070910');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(viewLeft, 0, drawW, WORLD_H);

  // 2. Siluet Dinding & Lengkungan Batu Gua (parallax halus)
  ctx.fillStyle = 'rgba(20, 26, 40, 0.55)';
  const archStart = Math.floor(viewLeft / 340) - 1;
  const archEnd = Math.ceil(viewRight / 340) + 1;
  for (let i = archStart; i <= archEnd; i++) {
    const ax = i * 340;
    ctx.beginPath();
    ctx.moveTo(ax, 0);
    ctx.lineTo(ax + 115, 0);
    ctx.quadraticCurveTo(ax + 70, 240, ax + 145, WORLD_H);
    ctx.lineTo(ax, WORLD_H);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Langit-langit Gua Berbatu
  ctx.fillStyle = '#111623';
  ctx.beginPath();
  ctx.moveTo(viewLeft, 0);
  for (let x = Math.floor(viewLeft / 80) * 80; x <= viewRight + 80; x += 80) {
    const jag = 48 + Math.sin(x * 0.017) * 10 + Math.cos(x * 0.043) * 6;
    ctx.lineTo(x, jag);
  }
  ctx.lineTo(viewRight + 80, 0);
  ctx.closePath();
  ctx.fill();

  // 4. Debu Gua Melayang
  for (const d of state.caveDust) {
    if (d.x < viewLeft || d.x > viewRight) continue;
    const dy = d.y + Math.sin(state.time * 0.8 + d.phase) * 10;
    ctx.fillStyle = `rgba(148, 163, 184, ${0.14 + 0.1 * Math.sin(state.time + d.phase)})`;
    ctx.beginPath();
    ctx.arc(d.x, dy, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Arus Udara Gua (Updrafts)
  for (const u of state.updrafts) {
    if (u.x + u.w < viewLeft || u.x > viewRight) continue;
    const uGrad = ctx.createLinearGradient(u.x, u.y + u.h, u.x, u.y);
    uGrad.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
    uGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.08)');
    uGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = uGrad;
    ctx.fillRect(u.x, u.y, u.w, u.h);

    // Garis aliran udara naik
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.36)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 3; s++) {
      const lx = u.x + u.w * (0.22 + s * 0.28);
      const offset = ((state.time * 135 + s * 95) % u.h);
      const y1 = u.y + u.h - offset;
      const y2 = Math.max(u.y, y1 - 44);
      ctx.beginPath();
      ctx.moveTo(lx + Math.sin(state.time * 3 + s) * 4, y1);
      ctx.lineTo(lx - Math.sin(state.time * 3 + s) * 4, y2);
      ctx.stroke();
    }
  }

  // 6. Lantai Gua dengan Celah Jurang (Pitfalls)
  const pits = [...state.pitfalls].sort((a, b) => a.x - b.x);
  let cursor = Math.min(0, viewLeft);
  const segments = [];
  for (const pit of pits) {
    if (pit.x > cursor) segments.push({ x: cursor, w: pit.x - cursor });
    cursor = Math.max(cursor, pit.x + pit.w);
  }
  segments.push({ x: cursor, w: Math.max(state.worldW, viewRight) - cursor + 200 });

  for (const seg of segments) {
    const fg = ctx.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
    fg.addColorStop(0, '#1e2536');
    fg.addColorStop(0.22, '#131826');
    fg.addColorStop(1, '#080a10');
    ctx.fillStyle = fg;
    ctx.fillRect(seg.x, GROUND_Y, seg.w, WORLD_H - GROUND_Y + 40);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.fillRect(seg.x, GROUND_Y, seg.w, 3);
  }

  // Kabut gelap di mulut jurang agar bahaya jelas terlihat
  for (const pit of pits) {
    const abyss = ctx.createLinearGradient(0, GROUND_Y - 10, 0, WORLD_H);
    abyss.addColorStop(0, 'rgba(225, 29, 72, 0.08)');
    abyss.addColorStop(0.5, 'rgba(15, 10, 20, 0.72)');
    abyss.addColorStop(1, 'rgba(4, 4, 9, 0.98)');
    ctx.fillStyle = abyss;
    ctx.fillRect(pit.x, GROUND_Y - 10, pit.w, WORLD_H - GROUND_Y + 30);
  }

  // 7. Batu Statis Gua
  for (const r of state.rocks) {
    if (r.x + r.w < viewLeft || r.x > viewRight) continue;
    const rg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    rg.addColorStop(0, '#333d54');
    rg.addColorStop(1, '#141926');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, [10, 10, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 8. Platform Batu Bergerak (Objek Pembantu)
  for (const mp of state.movingPlatforms) {
    if (mp.curX + mp.w < viewLeft || mp.curX > viewRight) continue;
    ctx.save();
    const pg = ctx.createLinearGradient(mp.curX, mp.curY, mp.curX, mp.curY + mp.h);
    pg.addColorStop(0, '#475569');
    pg.addColorStop(1, '#1e293b');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(mp.curX, mp.curY, mp.w, mp.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Garis rune bercahaya di tengah platform
    ctx.fillStyle = 'rgba(94, 234, 212, 0.7)';
    ctx.fillRect(mp.curX + 14, mp.curY + mp.h * 0.5 - 1.5, mp.w - 28, 3);
    ctx.restore();
  }

  // 9. Kristal Berduri (Perangkap Statis)
  for (const cr of state.crystals) {
    if (cr.x + cr.w < viewLeft || cr.x > viewRight) continue;
    ctx.save();
    const spikes = 3;
    const sw = cr.w / spikes;
    for (let i = 0; i < spikes; i++) {
      const sx = cr.x + i * sw;
      const tipX = sx + sw * 0.5;
      const tipY = cr.ceiling ? cr.y + cr.h : cr.y;
      const baseY = cr.ceiling ? cr.y : cr.y + cr.h;
      const cg = ctx.createLinearGradient(tipX, baseY, tipX, tipY);
      cg.addColorStop(0, '#4c0519');
      cg.addColorStop(0.55, '#be123c');
      cg.addColorStop(1, '#fda4af');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(sx + 1, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(sx + sw - 1, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 10. Stalaktit Jatuh (Perangkap Bergerak)
  for (const st of state.stalactites) {
    if (st.status === 'cooldown' || st.status === 'done') continue;
    if (st.x + st.w < viewLeft || st.x > viewRight) continue;
    ctx.save();
    const shakeX = st.status === 'shake' ? Math.sin(state.time * 68) * 3.5 : 0;
    const sx = st.x + shakeX;
    const sg = ctx.createLinearGradient(sx, st.curY, sx, st.curY + st.h);
    sg.addColorStop(0, '#334155');
    sg.addColorStop(0.7, '#64748b');
    sg.addColorStop(1, st.status === 'shake' ? '#fca5a5' : '#cbd5e1');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sx, st.curY);
    ctx.lineTo(sx + st.w, st.curY);
    ctx.lineTo(sx + st.w * 0.5, st.curY + st.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 11. Kawanan Kelelawar (Objek Penghalang Bergerak)
  for (const b of state.bats) {
    if (b.curX + 40 < viewLeft || b.curX - 40 > viewRight) continue;
    ctx.save();
    ctx.translate(b.curX, b.curY);
    const flap = Math.sin(state.time * 16 + b.phase) * 10;
    ctx.fillStyle = '#1e1b2e';
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 1.5;
    // Sayap kiri & kanan
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-14, -12 + flap, -24, 2 + flap * 0.6);
    ctx.quadraticCurveTo(-12, 8, 0, 5);
    ctx.quadraticCurveTo(12, 8, 24, 2 + flap * 0.6);
    ctx.quadraticCurveTo(14, -12 + flap, 0, 0);
    ctx.fill();
    ctx.stroke();
    // Tubuh & mata merah menyala
    ctx.fillStyle = '#0f0d1a';
    ctx.beginPath();
    ctx.arc(0, 1, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(-2.6, 0, 1.8, 0, Math.PI * 2);
    ctx.arc(2.6, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 12. Nyawa Tambahan Acak (+1 Hati)
  for (const heart of state.extraLives) {
    if (heart.collected) continue;
    if (heart.x + 40 < viewLeft || heart.x - 40 > viewRight) continue;
    const hy = heart.y + Math.sin(state.time * 3.2 + heart.phase) * 7;
    ctx.save();
    const glow = ctx.createRadialGradient(heart.x, hy, 4, heart.x, hy, 28);
    glow.addColorStop(0, 'rgba(251, 113, 133, 0.72)');
    glow.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(heart.x, hy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Bentuk hati
    ctx.translate(heart.x, hy);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.bezierCurveTo(-12, 1, -13, -10, -5, -10);
    ctx.bezierCurveTo(-1, -10, 0, -6, 0, -5);
    ctx.bezierCurveTo(0, -6, 1, -10, 5, -10);
    ctx.bezierCurveTo(13, -10, 12, 1, 0, 9);
    ctx.fill();
    ctx.restore();
  }

  // 13. Gerbang Keluar Gua (Pintu Cahaya)
  if (state.portal) {
    const pt = state.portal;
    const pGlow = ctx.createRadialGradient(pt.x, pt.y, 6, pt.x, pt.y, pt.r * 2.1);
    pGlow.addColorStop(0, 'rgba(253, 224, 71, 0.78)');
    pGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.35)');
    pGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#061a14';
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r * (0.48 + 0.08 * Math.sin(state.time * 4)), 0, Math.PI * 2);
    ctx.stroke();
  }

  // 14. Partikel Efek
  for (const pt of state.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life * 1.4);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 15. Karakter Bayangan (berkedip saat invulnerable)
  const p = state.player;
  const blinkOff = state.invulnTimer > 0 && Math.floor(state.time * 16) % 2 === 0;
  if (!blinkOff) {
    // Cahaya redup alami di sekitar karakter dalam gua gelap
    const aura = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 145);
    aura.addColorStop(0, 'rgba(94, 234, 212, 0.16)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 145, 0, Math.PI * 2);
    ctx.fill();

    // Jejak bayangan
    for (let i = 0; i < p.trail.length; i++) {
      const tr = p.trail[i];
      const alpha = (i / p.trail.length) * 0.3;
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, p.r * (0.45 + 0.45 * (i / p.trail.length)), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tubuh karakter
    ctx.fillStyle = '#070b14';
    ctx.strokeStyle = activeWhistleZone === 'lift' ? '#38bdf8' : (activeWhistleZone === 'glide' ? '#34d399' : '#94a3b8');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mata menyala searah pandangan
    const ex = p.x + p.facing * 6;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(ex - 4, p.y - 3, 3.2, 0, Math.PI * 2);
    ctx.arc(ex + 4, p.y - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Indikator arah panah
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    const tipX = p.x + p.facing * (p.r + 12);
    ctx.moveTo(tipX, p.y);
    ctx.lineTo(tipX - p.facing * 7, p.y - 5);
    ctx.lineTo(tipX - p.facing * 7, p.y + 5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // 16. Vignette Gua Gelap di tepi layar (suasana suram tanpa menutupi rintangan)
  ctx.save();
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 4, 10, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
