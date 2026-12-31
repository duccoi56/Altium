// Interactive 3D PCB Viewer (Drag-to-Orbit, Flip Board V+B, Multi-Component Types, 4-Layer Indicator)

import { BOARD_RECT, traceWidthPx, getAllPads } from './cad_geometry.js';
import { computeMaxComponentHeightMm } from './fab_export.js';

export function drawPcb3D(ctx, cw, ch, state) {
  const { components, traces, vias, zoom, yaw3D, pitch3D, flip3D, gndPourActive, is4Layer } = state;
  ctx.save();
  const bgGrad = ctx.createRadialGradient(cw / 2, ch / 2, 40, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
  bgGrad.addColorStop(0, '#172338');
  bgGrad.addColorStop(1, '#070a10');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, cw, ch);

  const scale = Math.min(cw / 780, ch / 470) * (zoom || 1);
  const cx = cw / 2;
  const cy = ch / 2 + 8;
  const cosY = Math.cos(yaw3D), sinY = Math.sin(yaw3D);
  const cosP = Math.cos(pitch3D), sinP = Math.sin(pitch3D);
  const flipSign = flip3D ? -1 : 1;

  const proj = (bx, by, bz) => {
    const lx = (bx - 320) * flipSign;
    const ly = (by - 210);
    const lz = bz * flipSign;
    const rx = lx * cosY - ly * sinY;
    const ry = lx * sinY + ly * cosY;
    const sy = ry * sinP - lz * cosP;
    const depth = ry * cosP + lz * sinP;
    return { x: cx + rx * scale, y: cy + sy * scale, depth };
  };

  const b = BOARD_RECT;
  const thickness = is4Layer ? 15 : 12;
  const zTop = flip3D ? -thickness : 0;
  const zBot = flip3D ? 0 : -thickness;

  const topCorners = [
    proj(b.x, b.y, zTop),
    proj(b.x + b.w, b.y, zTop),
    proj(b.x + b.w, b.y + b.h, zTop),
    proj(b.x, b.y + b.h, zTop)
  ];
  const botCorners = [
    proj(b.x, b.y, zBot),
    proj(b.x + b.w, b.y, zBot),
    proj(b.x + b.w, b.y + b.h, zBot),
    proj(b.x, b.y + b.h, zBot)
  ];

  // v14.2: Soft ambient board drop shadow for crisp 3D depth separation
  ctx.save();
  const shadowCorners = [
    proj(b.x, b.y, zBot - 14),
    proj(b.x + b.w, b.y, zBot - 14),
    proj(b.x + b.w, b.y + b.h, zBot - 14),
    proj(b.x, b.y + b.h, zBot - 14)
  ];
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.beginPath();
  ctx.moveTo(shadowCorners[0].x, shadowCorners[0].y);
  ctx.lineTo(shadowCorners[1].x, shadowCorners[1].y);
  ctx.lineTo(shadowCorners[2].x, shadowCorners[2].y);
  ctx.lineTo(shadowCorners[3].x, shadowCorners[3].y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // FR-4 side edges (painter-sorted by average depth)
  const edgePairs = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([i, j]) => ({
    pts: [topCorners[i], topCorners[j], botCorners[j], botCorners[i]],
    depth: (topCorners[i].depth + topCorners[j].depth) / 2,
    shade: i % 2 === 0 ? '#064e3b' : '#043b2c'
  })).sort((a, b2) => a.depth - b2.depth);

  for (const edge of edgePairs) {
    ctx.fillStyle = edge.shade;
    ctx.beginPath();
    ctx.moveTo(edge.pts[0].x, edge.pts[0].y);
    ctx.lineTo(edge.pts[1].x, edge.pts[1].y);
    ctx.lineTo(edge.pts[2].x, edge.pts[2].y);
    ctx.lineTo(edge.pts[3].x, edge.pts[3].y);
    ctx.closePath();
    ctx.fill();
  }

  // Soldermask face (Top = Emerald Green, Bottom = Deep Blue-Teal; brighter if GND Pour active)
  const faceZ = flip3D ? zBot : zTop;
  const facePts = flip3D ? botCorners : topCorners;
  const maskGrad = ctx.createLinearGradient(facePts[0].x, facePts[0].y, facePts[2].x, facePts[2].y);
  if (flip3D) {
    maskGrad.addColorStop(0, gndPourActive ? '#1d4ed8' : '#1e3a5f');
    maskGrad.addColorStop(0.5, gndPourActive ? '#155e75' : '#164e63');
    maskGrad.addColorStop(1, '#0f172a');
  } else {
    maskGrad.addColorStop(0, gndPourActive ? '#10b981' : '#0f766e');
    maskGrad.addColorStop(0.5, '#047857');
    maskGrad.addColorStop(1, '#065f46');
  }
  ctx.fillStyle = maskGrad;
  ctx.beginPath();
  ctx.moveTo(facePts[0].x, facePts[0].y);
  ctx.lineTo(facePts[1].x, facePts[1].y);
  ctx.lineTo(facePts[2].x, facePts[2].y);
  ctx.lineTo(facePts[3].x, facePts[3].y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = flip3D ? '#38bdf8' : '#34d399';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Traces on active face
  const visibleLayer = flip3D ? 'bot' : 'top';
  const traceZ = faceZ + (flip3D ? -0.8 : 0.8);
  for (const tr of traces) {
    if (tr.points.length < 2) continue;
    const isFront = tr.layer === visibleLayer;
    ctx.strokeStyle = isFront
      ? (visibleLayer === 'top' ? 'rgba(52, 211, 153, 0.85)' : 'rgba(96, 165, 250, 0.9)')
      : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = Math.max(2, traceWidthPx(tr.widthMil) * 0.85 * scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    tr.points.forEach((pt, i) => {
      const p = proj(pt.x, pt.y, traceZ);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }

  // ENIG Gold Pads & Vias
  const padZ = faceZ + (flip3D ? -1.2 : 1.2);
  for (const v of vias) {
    const p = proj(v.x, v.y, padZ);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 5 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 1.8 * scale, 1.1 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
  }
  for (const padObj of getAllPads(components)) {
    if (padObj.comp && padObj.comp.layer !== visibleLayer && padObj.comp.type !== 'CONN') continue;
    const p = proj(padObj.x, padObj.y, padZ);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 6.5 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 2.2 * scale, 1.4 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
  }

  // Extruded 3D Component Bodies sorted by camera depth
  const sortedComps = components
    .filter(c => c.layer === visibleLayer)
    .map(c => ({ comp: c, depth: proj(c.x, c.y, faceZ).depth }))
    .sort((a, b2) => a.depth - b2.depth);

  const heightMap = { CONN: 28, ANT: 0.5, IND: 26, LED: 22, IC: 18, XTAL: 14, CAP: 16, DIODE: 15, TVS: 14, RES: 12 };
  const colorMap = {
    CONN: ['#94a3b8', '#64748b', '#cbd5e1'],
    IC:   ['#1e293b', '#0f172a', '#334155'],
    IND:  ['#334155', '#1e293b', '#475569'],
    LED:  ['#10b981', '#059669', '#34d399'],
    XTAL: ['#cbd5e1', '#94a3b8', '#e2e8f0'],
    CAP:  ['#b45309', '#78350f', '#d97706'],
    DIODE:['#1e293b', '#0f172a', '#475569'],
    TVS:  ['#1e293b', '#0f172a', '#38bdf8'],
    RES:  ['#1d4ed8', '#1e3a8a', '#3b82f6']
  };

  for (const { comp: c } of sortedComps) {
    const cType = String(c.type || c.kind || 'IC').toUpperCase();
    const h3d = heightMap[cType] || 15;
    const zBase = faceZ + (flip3D ? -1.5 : 1.5);
    const zTopComp = faceZ + (flip3D ? -h3d : h3d);
    const hw = (c.rot % 180 === 0 ? c.w : c.h) / 2;
    const hh = (c.rot % 180 === 0 ? c.h : c.w) / 2;

    const base = [
      proj(c.x - hw, c.y - hh, zBase),
      proj(c.x + hw, c.y - hh, zBase),
      proj(c.x + hw, c.y + hh, zBase),
      proj(c.x - hw, c.y + hh, zBase)
    ];
    const top = [
      proj(c.x - hw, c.y - hh, zTopComp),
      proj(c.x + hw, c.y - hh, zTopComp),
      proj(c.x + hw, c.y + hh, zTopComp),
      proj(c.x - hw, c.y + hh, zTopComp)
    ];
    const [topCol, sideCol, hiCol] = colorMap[cType] || colorMap.IC;

    const faces = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([i, j]) => ({
      pts: [base[i], base[j], top[j], top[i]],
      depth: (base[i].depth + base[j].depth) / 2,
      col: i % 2 === 0 ? sideCol : topCol
    })).sort((a, b2) => a.depth - b2.depth);

    for (const f of faces) {
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      ctx.lineTo(f.pts[1].x, f.pts[1].y);
      ctx.lineTo(f.pts[2].x, f.pts[2].y);
      ctx.lineTo(f.pts[3].x, f.pts[3].y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.45)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    ctx.lineTo(top[1].x, top[1].y);
    ctx.lineTo(top[2].x, top[2].y);
    ctx.lineTo(top[3].x, top[3].y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    if (cType === 'IC') {
      const p1 = proj(c.x - hw + 6, c.y - hh + 6, zTopComp);
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, Math.max(2, 2.6 * scale), 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
    }
    const lbl = proj(c.x, c.y, zTopComp);
    ctx.fillStyle = cType === 'XTAL' || cType === 'CONN' ? '#0f172a' : '#f8fafc';
    ctx.font = `bold ${Math.max(9, Math.round(10 * scale))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.id, lbl.x, lbl.y);
  }

  // Bottom-left 3D Orbit HUD
  ctx.save();
  const orbitTxt = `3D ${is4Layer ? '4-Lớp' : '2-Lớp'} • Mặt: ${flip3D ? 'BOTTOM' : 'TOP'} • Kéo để xoay`;
  ctx.font = '11px "JetBrains Mono", monospace';
  const orbitW = Math.min(cw - 24, Math.max(250, ctx.measureText(orbitTxt).width + 20));
  ctx.fillStyle = 'rgba(11, 15, 23, 0.86)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(12, ch - 34, orbitW, 24, 6); else ctx.rect(12, ch - 34, orbitW, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(orbitTxt, 22, ch - 22);
  ctx.restore();

  // Top-right (or stacked above on narrow screens) 3D Z-Clearance HUD — zero overlap!
  const zInfo = computeMaxComponentHeightMm(components);
  ctx.save();
  const zTxt = `Z-Clearance: Max ${zInfo.maxHeightMm}mm (${zInfo.tallestId}) • Tổng ${zInfo.totalStackMm}mm`;
  ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
  const zW = Math.min(cw - 24, Math.max(240, ctx.measureText(zTxt).width + 20));
  const zX = cw >= 580 ? cw - zW - 12 : 12;
  const zY = cw >= 580 ? ch - 34 : ch - 64;
  ctx.fillStyle = 'rgba(11, 15, 23, 0.88)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(zX, zY, zW, 24, 6); else ctx.rect(zX, zY, zW, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(zTxt, zX + 10, zY + 12);
  ctx.restore();
  ctx.restore();
}