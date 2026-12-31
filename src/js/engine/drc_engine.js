// Comprehensive 6-Rule Physical DRC Engine + Multi-Level Engineering Quality Evaluator

import {
  BOARD_RECT,
  PX_TO_MM,
  PAD_RADIUS,
  VIA_RADIUS,
  MIN_CLEARANCE_PX,
  KEEPOUT_MARGIN_PX,
  traceWidthPx,
  getAllPads,
  distPtToSegInfo,
  distSegToSeg,
  segmentsIntersect,
  computeConnectivityData,
  netTotalLengthMm,
  computeBoundingAreaMm2
} from './cad_geometry.js';

export function runDrcEngine(componentsList, tracesList, viasList, options = {}) {
  const comps = componentsList || [];
  const traces = tracesList || [];
  const vias = viasList || [];
  const pads = getAllPads(comps);
  const errors = [];

  // Rule 1: Un-Routed Net Constraint (MST + optional GND Polygon Pour)
  const conn = computeConnectivityData(comps, traces, vias, options);
  conn.unroutedPairs.forEach(pair => {
    errors.push({
      type: 'Un-Routed Net',
      severity: 'error',
      msg: `Net [${pair.net}]: Chưa nối ${pair.a.id} → ${pair.b.id}`,
      x: (pair.a.x + pair.b.x) / 2,
      y: (pair.a.y + pair.b.y) / 2
    });
  });

  // Rule 2: Trace-to-Trace Short & Clearance (Exact segment-segment + actual widths)
  for (let i = 0; i < traces.length; i++) {
    const t1 = traces[i];
    const hw1 = traceWidthPx(t1.widthMil) / 2;
    for (let j = i + 1; j < traces.length; j++) {
      const t2 = traces[j];
      if (t1.net === t2.net || t1.layer !== t2.layer) continue;
      const hw2 = traceWidthPx(t2.widthMil) / 2;
      const reqDist = hw1 + hw2 + MIN_CLEARANCE_PX;
      let worst = null;
      for (let a = 0; a < t1.points.length - 1; a++) {
        for (let b = 0; b < t2.points.length - 1; b++) {
          const res = distSegToSeg(t1.points[a], t1.points[a + 1], t2.points[b], t2.points[b + 1]);
          if (res.dist < reqDist && (!worst || res.dist < worst.dist)) {
            worst = res;
          }
        }
      }
      if (worst) {
        const isShort = worst.dist < (hw1 + hw2 - 0.1);
        errors.push({
          type: isShort ? 'Short-Circuit' : 'Clearance Violation',
          severity: 'error',
          msg: `${isShort ? 'Chập mạch (cắt/đè dây)' : 'Vi phạm Clearance (< 6 mil)'} trên ${t1.layer.toUpperCase()} giữa [${t1.net}] và [${t2.net}]`,
          x: worst.x,
          y: worst.y
        });
      }
    }
  }

  // Rule 3: Trace-to-Pad Clearance (different nets)
  for (const tr of traces) {
    const hw = traceWidthPx(tr.widthMil) / 2;
    const reqPadDist = hw + PAD_RADIUS + MIN_CLEARANCE_PX;
    for (const pad of pads) {
      if (pad.net === tr.net) continue;
      const isThtPad = (typeof pad.comp.tht === 'boolean' ? pad.comp.tht : pad.comp.type === 'CONN') || Boolean(pad.tht);
      if (!isThtPad && tr.layer !== (pad.comp.layer || 'top')) continue;
      let hitPt = null;
      for (let s = 0; s < tr.points.length - 1; s++) {
        const info = distPtToSegInfo(pad.x, pad.y, tr.points[s].x, tr.points[s].y, tr.points[s + 1].x, tr.points[s + 1].y);
        if (info.dist < reqPadDist) {
          hitPt = { x: (pad.x + info.cx) / 2, y: (pad.y + info.cy) / 2, dist: info.dist };
          break;
        }
      }
      if (hitPt) {
        errors.push({
          type: 'Trace-Pad Clearance',
          severity: 'error',
          msg: `Dây [${tr.net}] (${tr.layer.toUpperCase()}) chạm/quá sát Pad ${pad.id} [${pad.net}]`,
          x: hitPt.x,
          y: hitPt.y
        });
      }
    }
  }

  // Rule 4: Via-to-Trace, Via-to-Pad & Via-to-Via Clearance (both layers)
  for (let i = 0; i < vias.length; i++) {
    const v = vias[i];
    for (const tr of traces) {
      if (tr.net === v.net) continue;
      const hw = traceWidthPx(tr.widthMil) / 2;
      const reqDist = hw + VIA_RADIUS + MIN_CLEARANCE_PX;
      for (let s = 0; s < tr.points.length - 1; s++) {
        const info = distPtToSegInfo(v.x, v.y, tr.points[s].x, tr.points[s].y, tr.points[s + 1].x, tr.points[s + 1].y);
        if (info.dist < reqDist) {
          errors.push({
            type: 'Via-Trace Clearance',
            severity: 'error',
            msg: `Via [${v.net}] chạm/quá sát dây [${tr.net}] (${tr.layer.toUpperCase()})`,
            x: (v.x + info.cx) / 2,
            y: (v.y + info.cy) / 2
          });
          break;
        }
      }
    }
    for (const pad of pads) {
      if (pad.net === v.net) continue;
      if (Math.hypot(v.x - pad.x, v.y - pad.y) < VIA_RADIUS + PAD_RADIUS + MIN_CLEARANCE_PX) {
        errors.push({
          type: 'Via-Pad Clearance',
          severity: 'error',
          msg: `Via [${v.net}] chạm/quá sát Pad ${pad.id} [${pad.net}]`,
          x: (v.x + pad.x) / 2,
          y: (v.y + pad.y) / 2
        });
      }
    }
    for (let j = i + 1; j < vias.length; j++) {
      const v2 = vias[j];
      if (v.net === v2.net) continue;
      if (Math.hypot(v.x - v2.x, v.y - v2.y) < VIA_RADIUS * 2 + MIN_CLEARANCE_PX) {
        errors.push({
          type: 'Via-Via Clearance',
          severity: 'error',
          msg: `Hai Via [${v.net}] và [${v2.net}] quá sát nhau (< 6 mil)`,
          x: (v.x + v2.x) / 2,
          y: (v.y + v2.y) / 2
        });
      }
    }
  }

  // Rule 5: Component Courtyard Collision (same layer)
  for (let i = 0; i < comps.length; i++) {
    const c1 = comps[i];
    const hw1 = (c1.rot % 180 === 0 ? c1.w : c1.h) / 2;
    const hh1 = (c1.rot % 180 === 0 ? c1.h : c1.w) / 2;
    for (let j = i + 1; j < comps.length; j++) {
      const c2 = comps[j];
      if (c1.layer !== c2.layer) continue;
      const hw2 = (c2.rot % 180 === 0 ? c2.w : c2.h) / 2;
      const hh2 = (c2.rot % 180 === 0 ? c2.h : c2.w) / 2;
      const overlapX = (hw1 + hw2) - Math.abs(c1.x - c2.x);
      const overlapY = (hh1 + hh2) - Math.abs(c1.y - c2.y);
      if (overlapX > 1 && overlapY > 1) {
        errors.push({
          type: 'Component Collision',
          severity: 'error',
          msg: `Linh kiện ${c1.id} và ${c2.id} chồng đè thân (Courtyard) trên lớp ${c1.layer.toUpperCase()}`,
          x: (c1.x + c2.x) / 2,
          y: (c1.y + c2.y) / 2
        });
      }
    }
  }

  // Rule 6: Board Edge / Keep-Out Clearance
  const minX = BOARD_RECT.x + KEEPOUT_MARGIN_PX;
  const maxX = BOARD_RECT.x + BOARD_RECT.w - KEEPOUT_MARGIN_PX;
  const minY = BOARD_RECT.y + KEEPOUT_MARGIN_PX;
  const maxY = BOARD_RECT.y + BOARD_RECT.h - KEEPOUT_MARGIN_PX;

  for (const tr of traces) {
    const hw = traceWidthPx(tr.widthMil) / 2;
    for (const pt of tr.points) {
      if (pt.x - hw < minX || pt.x + hw > maxX || pt.y - hw < minY || pt.y + hw > maxY) {
        errors.push({
          type: 'Keep-Out Violation',
          severity: 'error',
          msg: `Dây [${tr.net}] chạm hoặc vượt ranh giới Keep-Out viền bo`,
          x: Math.max(BOARD_RECT.x, Math.min(BOARD_RECT.x + BOARD_RECT.w, pt.x)),
          y: Math.max(BOARD_RECT.y, Math.min(BOARD_RECT.y + BOARD_RECT.h, pt.y))
        });
        break;
      }
    }
  }
  for (const v of vias) {
    if (v.x - VIA_RADIUS < minX || v.x + VIA_RADIUS > maxX || v.y - VIA_RADIUS < minY || v.y + VIA_RADIUS > maxY) {
      errors.push({
        type: 'Keep-Out Violation',
        severity: 'error',
        msg: `Via [${v.net}] quá sát viền cắt bo mạch Keep-Out`,
        x: v.x,
        y: v.y
      });
    }
  }
  for (const c of comps) {
    const hw = ((c.rot || 0) % 180 === 0 ? c.w : c.h) / 2;
    const hh = ((c.rot || 0) % 180 === 0 ? c.h : c.w) / 2;
    if (c.x - hw < BOARD_RECT.x || c.x + hw > BOARD_RECT.x + BOARD_RECT.w || c.y - hh < BOARD_RECT.y || c.y + hh > BOARD_RECT.y + BOARD_RECT.h) {
      errors.push({
        type: 'Keep-Out Violation',
        severity: 'error',
        msg: `Linh kiện ${c.id} (${c.name}) nhô ra ngoài viền cắt bo mạch BOARD_RECT`,
        x: Math.max(BOARD_RECT.x, Math.min(BOARD_RECT.x + BOARD_RECT.w, c.x)),
        y: Math.max(BOARD_RECT.y, Math.min(BOARD_RECT.y + BOARD_RECT.h, c.y))
      });
    }
  }
  for (const pad of pads) {
    if (pad.x - PAD_RADIUS < minX || pad.x + PAD_RADIUS > maxX || pad.y - PAD_RADIUS < minY || pad.y + PAD_RADIUS > maxY) {
      errors.push({
        type: 'Keep-Out Violation',
        severity: 'error',
        msg: `Pad ${pad.id} [${pad.net}] vượt ranh giới Keep-Out viền bo mạch`,
        x: Math.max(BOARD_RECT.x, Math.min(BOARD_RECT.x + BOARD_RECT.w, pad.x)),
        y: Math.max(BOARD_RECT.y, Math.min(BOARD_RECT.y + BOARD_RECT.h, pad.y))
      });
    }
  }

  // Level-specific Engineering Quality Rules (SI/PI/Hot Loop/Decoupling)
  const eng = evaluateEngineeringQuality(comps, traces, vias, options, errors, conn);
  if (eng.extraErrors?.length) errors.push(...eng.extraErrors);

  return { errors, conn, engineering: eng };
}

export function evaluateEngineeringQuality(comps, traces, vias, options = {}, drcErrors = [], conn = null) {
  const levelId = options.levelId || 'lvl-1';
  const gndPourActive = !!options.gndPourActive;
  const planeSplitSlot = options.planeSplitSlot || null; // { x1, y1, x2, y2 }
  const pads = getAllPads(comps);
  const checks = [];
  const extraErrors = [];
  let score = 100;

  // Base DRC penalty
  if (drcErrors.length > 0) {
    score -= Math.min(55, drcErrors.length * 14);
    checks.push({ ok: false, label: `DRC vật lý: còn ${drcErrors.length} lỗi cần xử lý`, metric: `${drcErrors.length} lỗi` });
  } else {
    checks.push({ ok: true, label: 'DRC vật lý (6 luật Altium): Đạt 0 lỗi', metric: '0 lỗi' });
  }

  if (levelId === 'lvl-1') {
    // Check power net trace widths (+5V, +3V3)
    const pwrTraces = traces.filter(t => t.net === '+5V' || t.net === '+3V3');
    const narrowPwr = pwrTraces.some(t => (t.widthMil || 12) < 20);
    if (pwrTraces.length > 0 && narrowPwr) {
      score -= 10;
      checks.push({ ok: false, label: 'Dây nguồn (+5V/+3V3) đang mảnh (< 20 mil) — nên chọn 20–30 mil để giảm sụt áp', metric: '< 20 mil' });
    } else if (pwrTraces.length > 0) {
      checks.push({ ok: true, label: 'Độ rộng dây nguồn (+5V/+3V3) đạt chuẩn công suất (≥ 20 mil)', metric: 'Đạt' });
    }
  }

  if (levelId === 'lvl-2') {
    // MCU + Crystal + Decoupling
    const mcuVdd = pads.find(p => p.comp.id === 'U1' && p.net === '+3V3');
    const cDecVdd = pads.find(p => p.comp.id === 'C1' && p.net === '+3V3');
    if (mcuVdd && cDecVdd) {
      const distMm = Math.hypot(mcuVdd.x - cDecVdd.x, mcuVdd.y - cDecVdd.y) * PX_TO_MM;
      const ok = distMm <= 9.0;
      if (!ok) score -= 18;
      checks.push({
        ok,
        label: ok
          ? `Tụ Decoupling C1 đặt sát chân VDD của MCU (${distMm.toFixed(1)} mm ≤ 9 mm)`
          : `Tụ Decoupling C1 còn quá xa chân VDD của MCU (${distMm.toFixed(1)} mm > 9 mm) — hãy kéo C1 lại sát U1!`,
        metric: `${distMm.toFixed(1)} mm`
      });
    }

    const xtalLen = netTotalLengthMm(traces, 'OSC_IN') + netTotalLengthMm(traces, 'OSC_OUT');
    if (xtalLen > 0) {
      const ok = xtalLen <= 28;
      if (!ok) score -= 15;
      checks.push({
        ok,
        label: ok
          ? `Tổng đường thạch anh OSC_IN/OUT ngắn gọn (${xtalLen.toFixed(1)} mm ≤ 28 mm)`
          : `Đường thạch anh OSC quá dài (${xtalLen.toFixed(1)} mm > 28 mm) — hãy kéo Y1 sát cạnh U1!`,
        metric: `${xtalLen.toFixed(1)} mm`
      });
    }

    if (gndPourActive) {
      checks.push({ ok: true, label: 'Đã phủ đồng mặt phẳng GND (Polygon Pour T+G+A)', metric: 'BẬT' });
    } else {
      score -= 12;
      checks.push({ ok: false, label: 'Chưa phủ đồng GND (bấm nút Phủ đồng GND / T+G+A) để giảm trở kháng đất', metric: 'TẮT' });
    }
  }

  if (levelId === 'lvl-3') {
    // Buck Converter Hot Loop + Power Width + FB Separation
    const cIn = comps.find(c => c.id === 'CIN');
    const uBuck = comps.find(c => c.id === 'U1');
    const l1 = comps.find(c => c.id === 'L1');
    if (cIn && uBuck && l1) {
      const hotPts = pads
        .filter(p => p.comp && (p.comp.id === 'CIN' || p.comp.id === 'U1' || p.comp.id === 'L1'))
        .map(p => ({ x: p.x, y: p.y }));
      const areaMm2 = computeBoundingAreaMm2(hotPts);
      const ok = areaMm2 <= 650;
      if (!ok) score -= 22;
      checks.push({
        ok,
        label: ok
          ? `Vòng dòng nóng Hot Loop (CIN–U1–L1) gọn đẹp (${Math.round(areaMm2)} mm² ≤ 650 mm²)`
          : `Vòng dòng nóng Hot Loop quá lớn (${Math.round(areaMm2)} mm² > 650 mm²) — hãy gom CIN và L1 sát cạnh U1 để giảm nhiễu EMI!`,
        metric: `${Math.round(areaMm2)} mm²`
      });
    }

    const pwrTraces = traces.filter(t => ['+12V', 'SW', '+5V'].includes(t.net));
    const hasThinPwr = pwrTraces.some(t => (t.widthMil || 12) < 25);
    if (pwrTraces.length > 0) {
      if (hasThinPwr) score -= 15;
      checks.push({
        ok: !hasThinPwr,
        label: !hasThinPwr
          ? 'Các dây công suất Buck (+12V / SW / +5V) đủ bản rộng (≥ 25 mil)'
          : 'Có dây công suất (+12V / SW / +5V) mỏng < 25 mil — cần ≥ 25 mil để chịu dòng chuyển mạch!',
        metric: hasThinPwr ? '< 25 mil' : '≥ 25 mil'
      });
    }

    const fbTraces = traces.filter(t => t.net === 'FB');
    const swTraces = traces.filter(t => t.net === 'SW');
    let fbTooClose = false;
    for (const fb of fbTraces) {
      for (const sw of swTraces) {
        for (let a = 0; a < fb.points.length - 1; a++) {
          for (let b = 0; b < sw.points.length - 1; b++) {
            const d = distSegToSeg(fb.points[a], fb.points[a + 1], sw.points[b], sw.points[b + 1]).dist * PX_TO_MM;
            if (d < 2.5) fbTooClose = true;
          }
        }
      }
    }
    if (fbTraces.length > 0 && swTraces.length > 0) {
      if (fbTooClose) score -= 15;
      checks.push({
        ok: !fbTooClose,
        label: !fbTooClose
          ? 'Dây hồi tiếp FB nhạy cảm được cách ly tốt khỏi nút chuyển mạch SW (≥ 2.5 mm)'
          : 'Cảnh báo nhiễu: Dây hồi tiếp FB đi quá sát nút SW (< 2.5 mm), dễ gây dao động điện áp ngõ ra!',
        metric: fbTooClose ? 'Gần SW' : 'An toàn'
      });
    }
  }

  if (levelId === 'lvl-4') {
    // 4-Layer USB Diff Pair (USB_DP, USB_DM) + L2 GND Plane Split Check
    const lenDp = netTotalLengthMm(traces, 'USB_DP');
    const lenDm = netTotalLengthMm(traces, 'USB_DM');
    if (lenDp > 0 && lenDm > 0) {
      const diffMm = Math.abs(lenDp - lenDm);
      const ok = diffMm <= 1.8;
      if (!ok) score -= 20;
      checks.push({
        ok,
        label: ok
          ? `Độ lệch chiều dài cặp vi sai USB D+/D− đạt chuẩn (ΔL = ${diffMm.toFixed(2)} mm ≤ 1.8 mm)`
          : `Lệch chiều dài cặp vi sai USB D+/D− quá lớn (ΔL = ${diffMm.toFixed(2)} mm > 1.8 mm) — hãy cân bằng độ dài (Length Tuning)!`,
        metric: `ΔL ${diffMm.toFixed(2)} mm`
      });
    }

    if (planeSplitSlot) {
      let splitCrossed = false;
      const hsTraces = traces.filter(t => t.net === 'USB_DP' || t.net === 'USB_DM');
      for (const tr of hsTraces) {
        for (let i = 0; i < tr.points.length - 1; i++) {
          const hit = segmentsIntersect(
            tr.points[i].x, tr.points[i].y, tr.points[i + 1].x, tr.points[i + 1].y,
            planeSplitSlot.x1, planeSplitSlot.y1, planeSplitSlot.x2, planeSplitSlot.y2
          );
          if (hit.hit) {
            splitCrossed = true;
            extraErrors.push({
              type: 'Return Path Violation',
              severity: 'error',
              msg: `Cặp tốc độ cao [${tr.net}] đi băng ngang khe cắt trên mặt phẳng L2 GND — phá vỡ Return Current & trở kháng 90Ω!`,
              x: hit.x,
              y: hit.y
            });
          }
        }
      }
      if (hsTraces.length > 0) {
        if (splitCrossed) score -= 28;
        checks.push({
          ok: !splitCrossed,
          label: !splitCrossed
            ? 'Cặp USB D+/D− chạy hoàn toàn trên mặt phẳng tham chiếu L2 GND liền mạch'
            : 'LỖI NGHIÊM TRỌNG SI/EMI: Dây USB băng ngang khe cắt L2 GND — hãy đi vòng qua vùng GND liền!',
          metric: splitCrossed ? 'Cắt Plane!' : 'GND liền'
        });
      }
    }
  }

  if (levelId === 'lvl-5') {
    // V7 Senior Lab: TVS SM712 must be placed right next to RS-485 connector J1, and RF_50 trace kept short & clean
    const j1 = comps.find(c => c.id === 'J1');
    const d1 = comps.find(c => c.id === 'D1');
    if (j1 && d1) {
      const distMm = Math.hypot(j1.x - d1.x, j1.y - d1.y) * PX_TO_MM;
      const ok = distMm <= 20;
      if (!ok) score -= 22;
      checks.push({
        ok,
        label: ok
          ? `Diode TVS SM712 (D1) đặt sát đầu nối RS-485 J1 (${distMm.toFixed(1)} mm ≤ 20 mm) — xả ESD ngay cửa ngõ!`
          : `Diode TVS D1 đặt quá xa đầu nối J1 (${distMm.toFixed(1)} mm > 20 mm) — hãy kéo D1 lại ngay sát J1 trước khi vào MAX485!`,
        metric: `${distMm.toFixed(1)} mm`
      });
    }

    const rfLen = netTotalLengthMm(traces, 'RF_50');
    if (rfLen > 0) {
      const okRf = rfLen <= 45;
      if (!okRf) score -= 18;
      checks.push({
        ok: okRf,
        label: okRf
          ? `Đường dẫn sóng RF_50 ngắn gọn chuẩn 50 Ω (${rfLen.toFixed(1)} mm ≤ 45 mm)`
          : `Đường dẫn sóng RF_50 quá dài ngoằn ngoèo (${rfLen.toFixed(1)} mm > 45 mm) — hãy đi thẳng ngắn nhất tới Anten!`,
        metric: `${rfLen.toFixed(1)} mm`
      });
    }

    if (planeSplitSlot) {
      let rsInKeepout = false;
      const rsTraces = traces.filter(t => t.net === 'RS485_A' || t.net === 'RS485_B');
      const kr = planeSplitSlot.keepoutRect || null;
      const segHitsRect = (x1, y1, x2, y2, r) => {
        const inside = (x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
        if (inside(x1, y1)) return { hit: true, x: x1, y: y1 };
        if (inside(x2, y2)) return { hit: true, x: x2, y: y2 };
        const edges = [
          [r.x, r.y, r.x + r.w, r.y],
          [r.x + r.w, r.y, r.x + r.w, r.y + r.h],
          [r.x + r.w, r.y + r.h, r.x, r.y + r.h],
          [r.x, r.y + r.h, r.x, r.y]
        ];
        for (const [ex1, ey1, ex2, ey2] of edges) {
          const h = segmentsIntersect(x1, y1, x2, y2, ex1, ey1, ex2, ey2);
          if (h.hit) return h;
        }
        return { hit: false };
      };
      for (const tr of rsTraces) {
        for (let i = 0; i < tr.points.length - 1; i++) {
          const hit = kr
            ? segHitsRect(tr.points[i].x, tr.points[i].y, tr.points[i + 1].x, tr.points[i + 1].y, kr)
            : segmentsIntersect(
                tr.points[i].x, tr.points[i].y, tr.points[i + 1].x, tr.points[i + 1].y,
                planeSplitSlot.x1, planeSplitSlot.y1, planeSplitSlot.x2, planeSplitSlot.y2
              );
          if (hit.hit) {
            rsInKeepout = true;
            extraErrors.push({
              type: 'RF Keepout Violation',
              severity: 'error',
              msg: `Dây [${tr.net}] đi xâm lấn vùng Antenna Keepout 2.4 GHz — gây nhiễu & lệch cộng hưởng Anten!`,
              x: hit.x,
              y: hit.y
            });
          }
        }
      }
      if (rsTraces.length > 0) {
        if (rsInKeepout) score -= 25;
        checks.push({
          ok: !rsInKeepout,
          label: !rsInKeepout
            ? 'Vùng Antenna Keepout 2.4 GHz sạch sẽ, không bị dây RS-485 xâm lấn'
            : 'Vi phạm Antenna Keepout: dây RS-485 chạy vào vùng cấm của Anten 2.4 GHz!',
          metric: rsInKeepout ? 'Vi phạm RF!' : 'Sạch RF'
        });
      }
    }
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    checks,
    extraErrors
  };
}


/**
 * Phase 3 (v9.0): Signal Integrity & Manufacturing Analyzer
 * - Detects acute-angle Acid Traps (< 85 deg) at trace vertices
 * - Computes Differential Pair length skew (mm) for USB & RS-485 pairs
 */
export function analyzeSignalIntegrity(tracesList = []) {
  const acidTraps = [];
  for (const tr of tracesList) {
    const pts = tr.points || [];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const v1x = a.x - b.x, v1y = a.y - b.y;
      const v2x = c.x - b.x, v2y = c.y - b.y;
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);
      if (m1 < 2 || m2 < 2) continue;
      const cosAng = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
      const deg = Math.acos(cosAng) * (180 / Math.PI);
      if (deg < 85) {
        acidTraps.push({
          net: tr.net || 'NET',
          angleDeg: +deg.toFixed(1),
          x: b.x,
          y: b.y
        });
      }
    }
  }

  const pairs = [
    { name: 'USB 2.0 (D+/D−)', netA: 'USB_DP', netB: 'USB_DM', maxSkewMm: 1.8 },
    { name: 'RS-485 (A/B)',    netA: 'RS485_A', netB: 'RS485_B', maxSkewMm: 3.0 }
  ];
  const diffPairs = [];
  for (const p of pairs) {
    const lenA = netTotalLengthMm(tracesList, p.netA);
    const lenB = netTotalLengthMm(tracesList, p.netB);
    if (lenA > 0 || lenB > 0) {
      const skewMm = +Math.abs(lenA - lenB).toFixed(2);
      diffPairs.push({
        name: p.name,
        lenAMm: +lenA.toFixed(2),
        lenBMm: +lenB.toFixed(2),
        skewMm,
        ok: lenA > 0 && lenB > 0 && skewMm <= p.maxSkewMm
      });
    }
  }

  return { acidTraps, diffPairs };
}


/**
 * v14.2: Interactive Physical-Rule Fix Hints for DRC Errors
 */
export function getDrcFixHint(error) {
  const type = String(error?.type || '');
  const msg = String(error?.msg || '');
  if (type === 'Un-Routed Net') {
    if (msg.includes('GND')) {
      return 'Bật nút "Phủ GND" (T+G+A) để đổ đồng mặt đáy (Bottom), đồng thời đặt lỗ Via (phím *) sát các chân SMD GND ở lớp Top để nối xuống mặt phẳng GND đáy (hoặc dùng Ctrl+W nối thủ công).';
    }
    return 'Chọn công cụ Đi dây (Ctrl+W) hoặc chế độ 2 Chạm, nối liền các Pad cùng tên Net còn dây trắng (Ratsnest). Dây nguồn nên rộng ≥ 25 mil.';
  }
  if (type === 'Short-Circuit') {
    return 'Hai dây khác Net đang cắt nhau trên cùng 1 lớp đồng! Xóa 1 dây và nhấn phím * (Thả Via) để nhảy xuống lớp Bottom (xanh dương) chui qua an toàn.';
  }
  if (type.includes('Clearance')) {
    return 'Quy tắc vật lý: giữ khe hở cách điện (Clearance) tối thiểu ≥ 6 mil (0.15 mm) giữa hai dây/Pad/Via khác Net để xưởng không bị chập khi ăn mòn đồng.';
  }
  if (type === 'Component Collision') {
    return 'Chuyển sang công cụ Chọn (Di chuyển) và kéo tách hai linh kiện đang chồng đè để đảm bảo khoảng hở lắp ráp SMT (Courtyard).';
  }
  if (type === 'Keep-Out Violation') {
    return 'Giữ đường đồng cách mép bo tối thiểu ≥ 0.5 mm (20 mil) bên trong khung vàng Keep-Out để lưỡi phay V-Cut không cắt đứt dây.';
  }
  if (type === 'Return Path Violation') {
    return 'Không đi dây tốc độ cao cắt ngang khe hở trên mặt phẳng L2 GND! Hãy đi vòng lên vùng GND liền mạch phía trên (Y < 145) để giữ dòng hồi tiếp liên tục.';
  }
  if (type === 'RF Keepout Violation') {
    return 'Giữ sạch tuyệt đối vùng Antenna Keepout 2.4 GHz (không đi dây đồng hoặc RS-485 xâm lấn vùng cấm) để tránh lệch cộng hưởng Anten.';
  }
  return 'Kiểm tra khe hở Clearance ≥ 6 mil, đặt tụ lọc 100nF cách chân VCC < 3 mm và ưu tiên bẻ góc 45°.';
}

/**
 * v14.2: Pad & Net Inspector — compute total routed length, min trace width, and power-net < 20 mil warning
 */
export function inspectNetMetrics(components = [], traces = [], vias = [], netName = '') {
  const target = String(netName || '').trim();
  if (!target) return null;
  const allPads = getAllPads(components);
  const netPads = allPads.filter(p => p.net === target);
  const netTraces = traces.filter(t => t.net === target && t.points && t.points.length >= 2);
  const netVias = vias.filter(v => v.net === target);
  const totalLengthMm = +netTotalLengthMm(traces, target).toFixed(2);
  const widths = netTraces.map(t => Number(t.widthMil) || 12);
  const minWidthMil = widths.length > 0 ? Math.min(...widths) : null;
  const isPowerNet = /^(?:\+|(?:A|D|P)?GND$|SW(?:_NODE)?\b|5V|3V3|12V|VCC|VDD|VIN|VBUS|VBAT|VSYS|PWR)/i.test(target);
  const widthWarn = isPowerNet && minWidthMil !== null && minWidthMil < 20;
  return {
    net: target,
    padCount: netPads.length,
    traceCount: netTraces.length,
    viaCount: netVias.length,
    totalLengthMm,
    minWidthMil,
    isPowerNet,
    widthWarn,
    warningMsg: widthWarn
      ? `Cảnh báo: Dây nguồn [${target}] đang mỏng (${minWidthMil} mil < 20 mil) — dễ sụt áp/nóng mạch!`
      : null
  };
}
