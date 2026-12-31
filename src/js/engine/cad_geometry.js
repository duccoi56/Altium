// Pure 2D CAD Geometry, Kruskal MST Ratsnest, Hot Loop Area & Connectivity Engine

export const BOARD_RECT = { x: 60, y: 40, w: 520, h: 340 };
export const GRID_PX = 20;           // Major visual grid = 2.54 mm (100 mil)
export const PX_TO_MM = 0.127;       // 1 px = 0.127 mm = 5 mil (10 px = 1.27 mm)
export const PAD_RADIUS = 8.5;
export const VIA_RADIUS = 7;
export const MIN_CLEARANCE_PX = 2.2; // >= 6 mil visual-consistent clearance
export const KEEPOUT_MARGIN_PX = 5;

export function traceWidthPx(widthMil) {
  return Math.max(3, (widthMil || 12) * 0.35);
}

export function getPadWorldPos(comp, pad) {
  // Mirror local X coordinate when component is flipped to Bottom Layer (Altium L)
  const ldx = comp.layer === 'bot' ? -pad.dx : pad.dx;
  const ldy = pad.dy;
  const rad = (comp.rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: Math.round(comp.x + ldx * cos - ldy * sin),
    y: Math.round(comp.y + ldx * sin + ldy * cos)
  };
}

export function getAllPads(componentsList) {
  const out = [];
  for (const c of (componentsList || [])) {
    for (const p of c.pads) {
      const pos = getPadWorldPos(c, p);
      out.push({ comp: c, pad: p, x: pos.x, y: pos.y, net: p.net, id: p.id });
    }
  }
  return out;
}

export function distPtToSegInfo(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) {
    return { dist: Math.hypot(px - x1, py - y1), cx: x1, cy: y1 };
  }
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return { dist: Math.hypot(px - cx, py - cy), cx, cy };
}

export function distPtToSeg(px, py, x1, y1, x2, y2) {
  return distPtToSegInfo(px, py, x1, y1, x2, y2).dist;
}

export function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const rx = bx - ax, ry = by - ay;
  const sx = dx - cx, sy = dy - cy;
  const denom = rx * sy - ry * sx;
  const qpx = cx - ax, qpy = cy - ay;
  const eps = 1e-9;

  if (Math.abs(denom) > eps) {
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * ry - qpy * rx) / denom;
    if (t >= -eps && t <= 1 + eps && u >= -eps && u <= 1 + eps) {
      return { hit: true, x: ax + t * rx, y: ay + t * ry };
    }
    return { hit: false };
  }

  // Parallel check for collinear overlap
  const cross = qpx * ry - qpy * rx;
  if (Math.abs(cross) > 1e-6) return { hit: false };

  const rLenSq = rx * rx + ry * ry;
  if (rLenSq < eps) {
    const info = distPtToSegInfo(ax, ay, cx, cy, dx, dy);
    return info.dist < 1e-6 ? { hit: true, x: ax, y: ay } : { hit: false };
  }
  let t0 = ((cx - ax) * rx + (cy - ay) * ry) / rLenSq;
  let t1 = ((dx - ax) * rx + (dy - ay) * ry) / rLenSq;
  if (t0 > t1) { const tmp = t0; t0 = t1; t1 = tmp; }
  const lo = Math.max(0, t0);
  const hi = Math.min(1, t1);
  if (lo <= hi + eps) {
    const tm = (lo + hi) / 2;
    return { hit: true, x: ax + tm * rx, y: ay + tm * ry };
  }
  return { hit: false };
}

export function distSegToSeg(p1, p2, q1, q2) {
  const inter = segmentsIntersect(p1.x, p1.y, p2.x, p2.y, q1.x, q1.y, q2.x, q2.y);
  if (inter.hit) return { dist: 0, x: inter.x, y: inter.y };

  const c1 = distPtToSegInfo(p1.x, p1.y, q1.x, q1.y, q2.x, q2.y);
  const c2 = distPtToSegInfo(p2.x, p2.y, q1.x, q1.y, q2.x, q2.y);
  const c3 = distPtToSegInfo(q1.x, q1.y, p1.x, p1.y, p2.x, p2.y);
  const c4 = distPtToSegInfo(q2.x, q2.y, p1.x, p1.y, p2.x, p2.y);

  const candidates = [
    { dist: c1.dist, x: (p1.x + c1.cx) / 2, y: (p1.y + c1.cy) / 2 },
    { dist: c2.dist, x: (p2.x + c2.cx) / 2, y: (p2.y + c2.cy) / 2 },
    { dist: c3.dist, x: (q1.x + c3.cx) / 2, y: (q1.y + c3.cy) / 2 },
    { dist: c4.dist, x: (q2.x + c4.cx) / 2, y: (q2.y + c4.cy) / 2 }
  ];
  let best = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    if (candidates[i].dist < best.dist) best = candidates[i];
  }
  return best;
}

export function traceLengthPx(trace) {
  if (!trace || !trace.points || trace.points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < trace.points.length - 1; i++) {
    total += Math.hypot(trace.points[i + 1].x - trace.points[i].x, trace.points[i + 1].y - trace.points[i].y);
  }
  return total;
}

export function netTotalLengthMm(tracesList, netName) {
  let px = 0;
  for (const tr of (tracesList || [])) {
    if (tr.net === netName) px += traceLengthPx(tr);
  }
  return px * PX_TO_MM;
}

// Compute polygon bounding-box area in mm^2 for Buck Hot Loop evaluation
export function computeBoundingAreaMm2(points) {
  if (!points || points.length < 2) return 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return ((maxX - minX) * PX_TO_MM) * ((maxY - minY) * PX_TO_MM);
}

// Pure Connectivity & Kruskal Minimum Spanning Tree (MST) Ratsnest
// Supports T-junctions, strict Via-by-net isolation, and optional GND Polygon Pour
export function computeConnectivityData(componentsList, tracesList, viasList, options = {}) {
  const pads = getAllPads(componentsList || []);
  const traces = tracesList || [];
  const vias = viasList || [];
  const gndPourActive = !!options.gndPourActive;

  const nets = {};
  for (const p of pads) {
    if (!nets[p.net]) nets[p.net] = [];
    nets[p.net].push(p);
  }

  const unroutedPairs = [];
  let fullyRoutedNets = 0;

  for (const [netName, netPads] of Object.entries(nets)) {
    const nP = netPads.length;
    if (nP < 2) { fullyRoutedNets++; continue; }

    const netVias = vias.filter(v => v.net === netName);
    const netTraces = traces.filter(t => t.net === netName && t.points.length >= 2);

    const nV = netVias.length;
    const nT = netTraces.length;
    const hasBottomGndPour = Boolean(gndPourActive && netName === 'GND');
    const pourNode = nP + nV + nT;
    const totalNodes = pourNode + (hasBottomGndPour ? 1 : 0);
    const parent = Array.from({ length: totalNodes }, (_, i) => i);
    const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[ra] = rb;
    };

    const viaOffset = nP;
    const traceOffset = nP + nV;

    // 0. Bottom GND Copper Pour connects bottom-layer GND pads, THT/CONN GND pads, bottom GND traces, and GND vias
    if (hasBottomGndPour) {
      for (let i = 0; i < nP; i++) {
        const pComp = netPads[i].comp;
        const isCompTht = typeof pComp?.tht === 'boolean' ? pComp.tht : pComp?.type === 'CONN';
        if ((pComp?.layer || 'top') === 'bot' || isCompTht || netPads[i].tht) {
          union(i, pourNode);
        }
      }
      for (let v = 0; v < nV; v++) union(viaOffset + v, pourNode);
      for (let t = 0; t < nT; t++) {
        if (netTraces[t].layer === 'bot') union(traceOffset + t, pourNode);
      }
    }

    // 1. Pads to same-net Vias (physical copper overlap <= +0.5px tolerance)
    for (let i = 0; i < nP; i++) {
      for (let v = 0; v < nV; v++) {
        if (Math.hypot(netPads[i].x - netVias[v].x, netPads[i].y - netVias[v].y) <= PAD_RADIUS + VIA_RADIUS + 0.5) {
          union(i, viaOffset + v);
        }
      }
    }

    // 2. Pads & same-net Vias to same-net Trace segments (layer-checked for SMD pads)
    for (let t = 0; t < nT; t++) {
      const tr = netTraces[t];
      const halfW = traceWidthPx(tr.widthMil) / 2;
      for (let s = 0; s < tr.points.length - 1; s++) {
        const a = tr.points[s], b = tr.points[s + 1];
        for (let i = 0; i < nP; i++) {
          const pComp = netPads[i].comp;
          const isTht = (typeof pComp?.tht === 'boolean' ? pComp.tht : pComp?.type === 'CONN') || Boolean(netPads[i].tht);
          if (!isTht && (pComp?.layer || 'top') !== tr.layer) continue;
          if (distPtToSeg(netPads[i].x, netPads[i].y, a.x, a.y, b.x, b.y) <= PAD_RADIUS + halfW + 0.5) {
            union(i, traceOffset + t);
          }
        }
        for (let v = 0; v < nV; v++) {
          if (distPtToSeg(netVias[v].x, netVias[v].y, a.x, a.y, b.x, b.y) <= VIA_RADIUS + halfW + 0.5) {
            union(viaOffset + v, traceOffset + t);
          }
        }
      }
    }

    // 3. Same-net Traces on SAME layer touching / branching / intersecting (<= +0.5px physical overlap)
    for (let t1 = 0; t1 < nT; t1++) {
      const tr1 = netTraces[t1];
      const hw1 = traceWidthPx(tr1.widthMil) / 2;
      for (let t2 = t1 + 1; t2 < nT; t2++) {
        const tr2 = netTraces[t2];
        if (tr1.layer !== tr2.layer) continue;
        const hw2 = traceWidthPx(tr2.widthMil) / 2;
        const tol = hw1 + hw2 + 0.5;
        let connected = false;
        for (let a = 0; a < tr1.points.length - 1 && !connected; a++) {
          for (let b = 0; b < tr2.points.length - 1 && !connected; b++) {
            const res = distSegToSeg(tr1.points[a], tr1.points[a + 1], tr2.points[b], tr2.points[b + 1]);
            if (res.dist <= tol) {
              union(traceOffset + t1, traceOffset + t2);
              connected = true;
            }
          }
        }
      }
    }

    // 4. Kruskal MST for remaining disconnected pad clusters
    const candidateEdges = [];
    for (let i = 0; i < nP; i++) {
      for (let j = i + 1; j < nP; j++) {
        if (find(i) !== find(j)) {
          candidateEdges.push({
            i, j,
            dist: Math.hypot(netPads[i].x - netPads[j].x, netPads[i].y - netPads[j].y)
          });
        }
      }
    }
    candidateEdges.sort((e1, e2) => e1.dist - e2.dist);

    let netUnrouted = 0;
    for (const edge of candidateEdges) {
      if (find(edge.i) !== find(edge.j)) {
        unroutedPairs.push({ net: netName, a: netPads[edge.i], b: netPads[edge.j] });
        union(edge.i, edge.j);
        netUnrouted++;
      }
    }
    if (netUnrouted === 0) fullyRoutedNets++;
  }

  return { unroutedPairs, fullyRoutedNets, totalNets: Object.keys(nets).length };
}
