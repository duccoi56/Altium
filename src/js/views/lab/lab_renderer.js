// Submodule: 2D Canvas PCB Renderer & Ghost Guide Overlay
import {
  BOARD_RECT,
  GRID_PX,
  PX_TO_MM,
  PAD_RADIUS,
  VIA_RADIUS,
  traceWidthPx,
  getPadWorldPos,
  getAllPads
} from '../../engine/cad_geometry.js';
import { drawPcb3D } from '../../engine/pcb_3d.js';

export function drawPcb(pcbCanvas, pcbCtx, pcb, getLevelObj, computeOrthogonal) {
  if (!pcbCanvas || !pcbCtx) return;
  const rect = pcbCanvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const cw = rect.width, ch = rect.height;
  const lvl = getLevelObj();
  const snap = (v) => Math.round(v / (pcb.gridStepPx || 10)) * (pcb.gridStepPx || 10);

  if (pcb.mode3D) {
    drawPcb3D(pcbCtx, cw, ch, {
      components: pcb.components,
      traces: pcb.traces,
      vias: pcb.vias,
      zoom: pcb.zoom,
      yaw3D: pcb.yaw3D,
      pitch3D: pcb.pitch3D,
      flip3D: pcb.flip3D,
      gndPourActive: pcb.gndPourActive,
      is4Layer: lvl.is4Layer
    });
    return;
  }

  const ctx = pcbCtx;
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, cw, ch);

  const scale = Math.min(cw / 640, ch / 420) * pcb.zoom;
  const ox = (cw - 640 * scale) / 2 + (pcb.panX || 0);
  const oy = (ch - 420 * scale) / 2 + (pcb.panY || 0);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Board FR-4 surface
  ctx.fillStyle = pcb.gndPourActive ? 'rgba(16, 185, 129, 0.14)' : '#101826';
  ctx.fillRect(BOARD_RECT.x, BOARD_RECT.y, BOARD_RECT.w, BOARD_RECT.h);

  // Grid dots
  ctx.fillStyle = 'rgba(148,163,184,0.22)';
  for (let gx = BOARD_RECT.x; gx <= BOARD_RECT.x + BOARD_RECT.w; gx += GRID_PX) {
    for (let gy = BOARD_RECT.y; gy <= BOARD_RECT.y + BOARD_RECT.h; gy += GRID_PX) {
      ctx.fillRect(gx - 0.7, gy - 0.7, 1.4, 1.4);
    }
  }

  // Polygon Pour GND hatching indicator
  if (pcb.gndPourActive) {
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 1;
    for (let d = -BOARD_RECT.h; d < BOARD_RECT.w; d += 18) {
      ctx.beginPath();
      ctx.moveTo(BOARD_RECT.x + Math.max(0, d), BOARD_RECT.y + Math.max(0, -d));
      ctx.lineTo(BOARD_RECT.x + Math.min(BOARD_RECT.w, d + BOARD_RECT.h), BOARD_RECT.y + Math.min(BOARD_RECT.h, BOARD_RECT.w - d));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(lvl.is4Layer ? 'L2: SOLID GND PLANE' : 'BOTTOM: POLYGON POUR (GND)', BOARD_RECT.x + 10, BOARD_RECT.y + BOARD_RECT.h - 10);
  }

  // Level 4 L2 Plane Split Obstacle (visual warning!)
  if (lvl.planeSplitSlot) {
    const s = lvl.planeSplitSlot;
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 12;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.label ? s.label.split('(')[0].trim() : 'KHE CẮT L2 GND', s.x1, s.y1 - 8);
    ctx.fillText(s.subLabel || '(ĐI VÒNG PHÍA TRÊN!)', s.x1, s.y2 + 14);
    ctx.restore();
  }

  // Keep-Out border
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD_RECT.x, BOARD_RECT.y, BOARD_RECT.w, BOARD_RECT.h);

  // Ghost Reference Solution Overlay (all 6 levels)
  if (pcb.showGhostGuide) {
    drawGhostGuide(ctx, lvl, pcb);
  }

  // Traces (Bottom first, then Top)
  for (const drawLayer of ['bot', 'top']) {
    const dim = pcb.singleLayer && pcb.layer !== drawLayer;
    ctx.save();
    ctx.globalAlpha = dim ? 0.14 : 0.95;
    ctx.strokeStyle = drawLayer === 'top' ? '#ef4444' : '#3b82f6';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const tr of pcb.traces) {
      if (tr.layer !== drawLayer || tr.points.length < 2) continue;
      if (pcb.inspectedNet && tr.net === pcb.inspectedNet) {
        ctx.save();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
        ctx.lineWidth = traceWidthPx(tr.widthMil) + 5;
        ctx.beginPath();
        tr.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.restore();
      }
      ctx.lineWidth = traceWidthPx(tr.widthMil);
      ctx.beginPath();
      tr.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Active routing preview
  if (pcb.routing) {
    const last = pcb.routing.points[pcb.routing.points.length - 1];
    const snapPt = { x: snap(pcb.mouseBoard.x), y: snap(pcb.mouseBoard.y) };
    const prevSeg = computeOrthogonal(last, snapPt);
    const pts = [...pcb.routing.points, ...prevSeg];
    ctx.save();
    ctx.strokeStyle = pcb.routing.layer === 'top' ? '#f87171' : '#60a5fa';
    ctx.lineWidth = traceWidthPx(pcb.widthMil);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.restore();
  }

  // Vias
  for (const v of pcb.vias) {
    ctx.beginPath(); ctx.arc(v.x, v.y, VIA_RADIUS, 0, Math.PI * 2); ctx.fillStyle = '#eab308'; ctx.fill();
    ctx.beginPath(); ctx.arc(v.x, v.y, 2.8, 0, Math.PI * 2); ctx.fillStyle = '#090d14'; ctx.fill();
  }

  // Components & Pads
  for (const c of pcb.components) {
    const dim = pcb.singleLayer && pcb.layer !== c.layer;
    const hw = (c.rot % 180 === 0 ? c.w : c.h) / 2;
    const hh = (c.rot % 180 === 0 ? c.h : c.w) / 2;
    ctx.save();
    ctx.globalAlpha = dim ? 0.2 : 1;
    ctx.fillStyle = c.layer === 'top' ? 'rgba(30,41,59,0.78)' : 'rgba(30,58,138,0.45)';
    ctx.strokeStyle = c.id === pcb.selectedCompId ? '#38bdf8' : '#facc15';
    ctx.lineWidth = c.id === pcb.selectedCompId ? 2.4 : 1.5;
    ctx.fillRect(c.x - hw, c.y - hh, hw * 2, hh * 2);
    ctx.strokeRect(c.x - hw, c.y - hh, hw * 2, hh * 2);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.id, c.x, c.y - hh - 5);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px "JetBrains Mono", monospace';
    ctx.fillText(c.name || c.val || '', c.x, c.y + hh + 11);
    ctx.restore();

    for (const p of c.pads) {
      const pos = getPadWorldPos(c, p);
      const isInspected = pcb.inspectedNet && p.net === pcb.inspectedNet;
      if (isInspected) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, PAD_RADIUS + 5.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(pos.x, pos.y, PAD_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = isInspected ? '#22d3ee' : (pcb.routing && pcb.routing.net === p.net) ? '#38bdf8' : '#d97706';
      ctx.fill();
      ctx.lineWidth = isInspected ? 1.8 : 1.4; ctx.strokeStyle = isInspected ? '#ecfeff' : '#fef08a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 3.1, 0, Math.PI * 2); ctx.fillStyle = '#090d14'; ctx.fill();
      ctx.fillStyle = isInspected ? '#67e8f9' : '#e2e8f0';
      ctx.font = `${isInspected ? 'bold ' : ''}8px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(p.net, pos.x, pos.y + PAD_RADIUS + 9);
    }
  }

  // Kruskal MST Ratsnest airwires
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  for (const pair of pcb.cachedConn.unroutedPairs) {
    ctx.beginPath();
    ctx.moveTo(pair.a.x, pair.a.y);
    ctx.lineTo(pair.b.x, pair.b.y);
    ctx.stroke();
  }
  ctx.restore();

  // DRC error markers (v14.2: auto-pan focus halo & crosshair)
  pcb.drcErrors.forEach((er, idx) => {
    const foc = idx === pcb.focusedDrcIdx;
    ctx.save();
    if (foc) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
      ctx.beginPath();
      ctx.arc(er.x, er.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(er.x - 28, er.y); ctx.lineTo(er.x - 18, er.y);
      ctx.moveTo(er.x + 18, er.y); ctx.lineTo(er.x + 28, er.y);
      ctx.moveTo(er.x, er.y - 28); ctx.lineTo(er.x, er.y - 18);
      ctx.moveTo(er.x, er.y + 18); ctx.lineTo(er.x, er.y + 28);
      ctx.stroke();
    }
    ctx.strokeStyle = foc ? '#fde047' : '#fb7185';
    ctx.lineWidth = foc ? 3 : 2;
    ctx.beginPath();
    ctx.arc(er.x, er.y, foc ? 16 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Measure tool line
  if (pcb.measureStart) {
    const end = pcb.measureEnd || { x: snap(pcb.mouseBoard.x), y: snap(pcb.mouseBoard.y) };
    const distMm = Math.hypot(end.x - pcb.measureStart.x, end.y - pcb.measureStart.y) * PX_TO_MM;
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(pcb.measureStart.x, pcb.measureStart.y); ctx.lineTo(end.x, end.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#0f172a';
    const mx = (pcb.measureStart.x + end.x) / 2, my = (pcb.measureStart.y + end.y) / 2;
    ctx.fillRect(mx - 38, my - 12, 76, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pcb.unit === 'mm' ? `${distMm.toFixed(2)} mm` : `${(distMm / 0.0254).toFixed(0)} mil`, mx, my);
    ctx.restore();
  }

  // Phase 3 (v9.0): Schematic -> PCB Cross-Probe Halo Highlight
  if (pcb.crossProbeTarget) {
    const needle = String(pcb.crossProbeTarget).toUpperCase();
    ctx.save();
    for (const c of pcb.components) {
      if ((c.id || '').toUpperCase() === needle) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.strokeRect(c.x - (c.w || 36) / 2 - 6, c.y - (c.h || 24) / 2 - 6, (c.w || 36) + 12, (c.h || 24) + 12);
      }
    }
    for (const p of getAllPads(pcb.components)) {
      if ((p.net || '').toUpperCase().includes(needle) || (p.comp?.id || '').toUpperCase() === needle) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, PAD_RADIUS + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }


  ctx.restore();

  // Phase 2 (v8.0): Touch Magnifier Loupe when routing/dragging with finger on iOS/iPad
  if (pcb.touchLoupe && pcb.touchLoupe.active) {
    const { sx, sy, bx, by } = pcb.touchLoupe;
    const loupeR = 46;
    const lx = Math.max(loupeR + 8, Math.min(cw - loupeR - 8, sx));
    const ly = sy - 76 < loupeR + 8 ? Math.min(ch - loupeR - 8, sy + 76) : sy - 76;
    const mag = 2.0;

    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
    ctx.fillStyle = '#090d14';
    ctx.fill();
    ctx.clip();

    // Draw magnified board grid + crosshair around (bx, by)
    ctx.translate(lx, ly);
    ctx.scale(scale * mag, scale * mag);
    ctx.translate(-bx, -by);

    ctx.fillStyle = pcb.gndPourActive ? 'rgba(16, 185, 129, 0.16)' : '#101826';
    ctx.fillRect(BOARD_RECT.x, BOARD_RECT.y, BOARD_RECT.w, BOARD_RECT.h);

    for (const tr of pcb.traces) {
      if (!tr.points || tr.points.length < 2) continue;
      ctx.strokeStyle = tr.layer === 'top' ? '#ef4444' : '#3b82f6';
      ctx.lineWidth = traceWidthPx(tr.widthMil);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(tr.points[0].x, tr.points[0].y);
      for (let i = 1; i < tr.points.length; i++) ctx.lineTo(tr.points[i].x, tr.points[i].y);
      ctx.stroke();
    }

    for (const p of getAllPads(pcb.components)) {
      ctx.fillStyle = p.comp?.layer === 'bot' ? '#60a5fa' : '#eab308';
      ctx.beginPath();
      ctx.arc(p.x, p.y, PAD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Loupe ring & precision crosshair
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly);
    ctx.moveTo(lx, ly - 10); ctx.lineTo(lx, ly + 10);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawGhostGuide(ctx, lvl, pcb) {
  ctx.save();
  const drawPath = (pts, widthPx = 4, color = 'rgba(34, 211, 238, 0.55)', label = null) => {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = widthPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();
    if (label) {
      const a = pts[0], b = pts[1];
      const lx = (a[0] + b[0]) / 2;
      const ly = Math.min(a[1], b[1]) - 8;
      ctx.setLineDash([]);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  };

  const drawTargetZone = (x, y, w, h, text) => {
    ctx.save();
    ctx.fillStyle = 'rgba(34, 211, 238, 0.10)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y - h / 2 - 4);
    ctx.restore();
  };

  const drawBanner = (text) => {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 51, 68, 0.88)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(BOARD_RECT.x + 8, BOARD_RECT.y + 8, BOARD_RECT.w - 16, 20);
    ctx.strokeRect(BOARD_RECT.x + 8, BOARD_RECT.y + 8, BOARD_RECT.w - 16, 20);
    ctx.fillStyle = '#a5f3fc';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, BOARD_RECT.x + BOARD_RECT.w / 2, BOARD_RECT.y + 21);
    ctx.restore();
  };

  const padPos = (compId, padId) => {
    const c = pcb.components.find(k => k.id === compId);
    const p = c?.pads.find(k => k.id === padId);
    return c && p ? getPadWorldPos(c, p) : null;
  };

  if (lvl.id === 'lvl-1') {
    const j5 = padPos('J1', 'J1-1'), uIn = padPos('U1', 'U1-1');
    const uOut = padPos('U1', 'U1-3'), r1 = padPos('R1', 'R1-1'), r2 = padPos('R1', 'R1-2');
    const c1 = padPos('C1', 'C1-1'), ledA = padPos('LED1', 'LED1-1');
    if (j5 && uIn) drawPath([[j5.x, j5.y], [uIn.x - 24, j5.y], [uIn.x, uIn.y]], 6.5, 'rgba(34, 211, 238, 0.65)', '+5V (25 mil)');
    if (uOut && r1) drawPath([[uOut.x, uOut.y], [r1.x - 16, uOut.y], [r1.x, r1.y]], 6.5, 'rgba(34, 211, 238, 0.65)', '+3V3 (25 mil)');
    if (uOut && c1) drawPath([[uOut.x, uOut.y], [uOut.x, c1.y - 24], [c1.x, c1.y]], 5.5, 'rgba(34, 211, 238, 0.55)');
    if (r2 && ledA) drawPath([[r2.x, r2.y], [ledA.x, r2.y], [ledA.x, ledA.y]], 3.5, 'rgba(34, 211, 238, 0.65)', 'LED_A (12 mil)');
    drawBanner('GỢI Ý MẪU BÀI 1: Đi dây theo nét xanh ngọc + Bật "Phủ GND" để nối tự động toàn bộ GND');
  } else if (lvl.id === 'lvl-2') {
    drawTargetZone(218, 174, 58, 34, 'KÉO C1 VÀO ĐÂY (≤ 9mm)');
    drawTargetZone(398, 200, 62, 40, 'KÉO Y1 VÀO ĐÂY (NGẮN)');
    drawPath([[134, 274], [200, 274], [200, 174], [264, 174]], 6, 'rgba(34, 211, 238, 0.6)', '+3V3 (25 mil)');
    drawPath([[336, 180], [378, 180], [378, 200]], 3, 'rgba(34, 211, 238, 0.6)', 'OSC_IN');
    drawPath([[336, 220], [418, 220], [418, 200]], 3, 'rgba(34, 211, 238, 0.6)', 'OSC_OUT');
    drawBanner('GỢI Ý MẪU BÀI 2: Kéo C1 sát VDD, Y1 sát OSC_IN/OUT → Đi dây ngắn → Bật Phủ GND (T+G+A)');
  } else if (lvl.id === 'lvl-3') {
    drawTargetZone(222, 200, 60, 38, 'KÉO CIN SÁT U1');
    drawTargetZone(388, 176, 70, 56, 'KÉO L1 SÁT SW');
    drawTargetZone(470, 210, 62, 38, 'KÉO COUT SÁT L1');
    drawPath([[119, 182], [204, 182], [272, 182]], 7, 'rgba(34, 211, 238, 0.65)', '+12V (25-35 mil)');
    drawPath([[328, 182], [366, 176]], 7.5, 'rgba(34, 211, 238, 0.75)', 'SW NGẮN');
    drawPath([[410, 176], [452, 210], [452, 315], [420, 315]], 6.5, 'rgba(34, 211, 238, 0.55)', '+5V');
    drawPath([[328, 218], [328, 315], [380, 315]], 3, 'rgba(56, 189, 248, 0.75)', 'FB (TRÁNH XA SW)');
    drawBanner('GỢI Ý MẪU BÀI 3: Gom CIN + U1 + L1 tạo Hot Loop nhỏ gọn, dây công suất ≥ 25 mil');
  } else if (lvl.id === 'lvl-4') {
    drawPath([[133, 194], [220, 194], [260, 194], [286, 90], [358, 90], [408, 194], [451, 194]], 3.2, 'rgba(34, 211, 238, 0.75)', 'USB_DP (VÒNG LÊN TRÊN)');
    drawPath([[133, 226], [220, 226], [268, 226], [296, 118], [348, 118], [398, 226], [451, 226]], 3.2, 'rgba(56, 189, 248, 0.75)', 'USB_DM (SONG SONG)');
    drawBanner('GỢI Ý MẪU BÀI 4: Đi cặp USB D+/D− song song vòng LÊN TRÊN khe cắt cam (Y < 145) để ΔL ≤ 1.8 mm');
  } else if (lvl.id === 'lvl-5') {
    drawTargetZone(186, 270, 56, 66, 'KÉO TVS D1 SÁT J1');
    drawPath([[284, 125], [507, 125]], 4.0, 'rgba(192, 132, 252, 0.8)', 'RF_50 NGẮN (50Ω)');
    drawPath([[128, 256], [186, 256], [400, 256]], 3.2, 'rgba(34, 211, 238, 0.75)', 'RS485_A');
    drawPath([[128, 284], [186, 284], [400, 284]], 3.2, 'rgba(56, 189, 248, 0.75)', 'RS485_B');
    drawBanner('GỢI Ý MẪU BÀI 5: Kéo TVS D1 sát J1 (≤ 20mm) → Đi RF_50 thẳng ra ANT1 → Đi RS-485 phía dưới');
  } else if (lvl.id === 'lvl-sandbox') {
    drawBanner('SANDBOX PRO: Thêm linh kiện từ thanh công cụ bên trên → Sắp xếp → Đi dây Top/Bottom → Xuất Gerber 7 lớp');
  }
  ctx.restore();
}

