// Phase 3 & v16.1: Manufacturing Output Engine
// JLCPCB BOM CSV, Pick-and-Place CPL CSV, Full 7-Layer RS-274X Gerber + Excellon Drill & Single-File ZIP Packager

import { BOARD_RECT, PX_TO_MM, getPadWorldPos } from './cad_geometry.js';

const PACKAGE_META = {
  mcu:      { footprint: 'LQFP-48_7x7mm',       lcsc: 'C8734',    heightMm: 1.6 },
  esp32:    { footprint: 'ESP32-WROOM-32E',     lcsc: 'C701342',  heightMm: 3.2 },
  buck:     { footprint: 'SOIC-8-EP_3.9x4.9mm', lcsc: 'C26588',   heightMm: 1.75 },
  rs485:    { footprint: 'SOIC-8_3.9x4.9mm',    lcsc: 'C19738',   heightMm: 1.75 },
  ic:       { footprint: 'SOIC-8_3.9x4.9mm',    lcsc: 'C9865',    heightMm: 1.75 },
  ldo:      { footprint: 'SOT-223-3',           lcsc: 'C6186',    heightMm: 1.8 },
  inductor: { footprint: 'IND_SMD_6x6mm',       lcsc: 'C167220',  heightMm: 4.5 },
  usb:      { footprint: 'USB-C-SMD-16P',       lcsc: 'C2765186', heightMm: 3.2 },
  conn:     { footprint: 'HDR_1x2_2.54mm',      lcsc: 'C492401',  heightMm: 6.0 },
  xtal:     { footprint: 'HC-49S_SMD',          lcsc: 'C115962',  heightMm: 1.2 },
  led:      { footprint: 'LED_0603',            lcsc: 'C2286',    heightMm: 0.8 },
  cap:      { footprint: 'C_0603',              lcsc: 'TBD',      heightMm: 0.55 },
  res:      { footprint: 'R_0603',              lcsc: 'TBD',      heightMm: 0.55 },
  tvs:      { footprint: 'SOD-323',             lcsc: 'C113031',  heightMm: 1.1 },
  sm712:    { footprint: 'SOT-23-3',            lcsc: 'C85364',   heightMm: 1.1 },
  ant:      { footprint: 'PCB_ANT_2.4GHz',      lcsc: 'N/A',      heightMm: 0.05 }
};

// Real JLCPCB Basic Parts mapping for common resistor & capacitor values
function lookupPassiveLcsc(type, rawVal = '') {
  const s = String(rawVal || '').toLowerCase().replace(/\s+/g, '');
  if (type === 'res') {
    if (/^10k/.test(s)) return { footprint: 'R_0603', lcsc: 'C25804', heightMm: 0.55 };
    if (/^1k(?!\d)/.test(s) || /^1\.0k/.test(s)) return { footprint: 'R_0603', lcsc: 'C21190', heightMm: 0.55 };
    if (/^4\.7k|^4k7/.test(s)) return { footprint: 'R_0603', lcsc: 'C23162', heightMm: 0.55 };
    if (/^5\.1k|^5k1/.test(s)) return { footprint: 'R_0603', lcsc: 'C23186', heightMm: 0.55 };
    if (/^100k/.test(s)) return { footprint: 'R_0603', lcsc: 'C25803', heightMm: 0.55 };
    if (/^330(?!k|m)/.test(s)) return { footprint: 'R_0603', lcsc: 'C23138', heightMm: 0.55 };
    if (/^120(?!k|m)/.test(s)) return { footprint: 'R_0603', lcsc: 'C22787', heightMm: 0.55 };
    if (/^0(r|ω|ohm)?$/.test(s)) return { footprint: 'R_0603', lcsc: 'C21189', heightMm: 0.55 };
    return PACKAGE_META.res;
  }
  if (type === 'cap') {
    if (/100n|0\.1u|0\.1µ/.test(s)) return { footprint: 'C_0603', lcsc: 'C14663', heightMm: 0.55 };
    if (/47u|47µ/.test(s)) return { footprint: 'C_1206', lcsc: 'C96123', heightMm: 1.6 };
    if (/22u|22µ/.test(s)) return { footprint: 'C_0805', lcsc: 'C45783', heightMm: 1.25 };
    if (/10u|10µ/.test(s)) return { footprint: 'C_0805', lcsc: 'C15850', heightMm: 0.85 };
    if (/(?:^|[^\d.])1[uµ](?:f|\b|$)/.test(s)) return { footprint: 'C_0603', lcsc: 'C15849', heightMm: 0.55 };
    if (/22p/.test(s)) return { footprint: 'C_0603', lcsc: 'C1653', heightMm: 0.55 };
    if (/18p/.test(s)) return { footprint: 'C_0603', lcsc: 'C1647', heightMm: 0.55 };
    return PACKAGE_META.cap;
  }
  return null;
}

export function inferComponentMeta(comp) {
  const kind = (comp.kind || comp.type || '').toLowerCase();
  const id = (comp.id || '').toUpperCase();
  const val = comp.val || comp.name || comp.label || '';
  const valNorm = String(val).toUpperCase();

  if (kind === 'res' || (!PACKAGE_META[kind] && id.startsWith('R'))) {
    if (/FB\s*DIV/.test(valNorm)) return { footprint: 'R_0603', lcsc: 'C25804', heightMm: 0.55 };
    return lookupPassiveLcsc('res', val);
  }
  if (kind === 'cap' || (!PACKAGE_META[kind] && id.startsWith('C'))) {
    return lookupPassiveLcsc('cap', val);
  }
  // Specific part/value matching before generic ic/conn/tvs fallback
  if (id.startsWith('ANT') || /ANT\b|ANTENNA|2\.4G/.test(valNorm) && !/ESP32/.test(valNorm)) return PACKAGE_META.ant;
  if (/USB-?C/.test(valNorm)) return PACKAGE_META.usb;
  if (/AMS1117|LDO/.test(valNorm)) return PACKAGE_META.ldo;
  if (/STM32/.test(valNorm)) return PACKAGE_META.mcu;
  if (/ESP32/.test(valNorm)) return PACKAGE_META.esp32;
  if (/BUCK|MP1584/.test(valNorm)) return PACKAGE_META.buck;
  if (/MAX485/.test(valNorm)) return PACKAGE_META.rs485;
  if (/SM712/.test(valNorm)) return PACKAGE_META.sm712;
  if (PACKAGE_META[kind]) return PACKAGE_META[kind];
  if (id.startsWith('U')) return PACKAGE_META.mcu;
  if (id.startsWith('J')) return PACKAGE_META.conn;
  if (id.startsWith('L')) return PACKAGE_META.inductor;
  if (id.startsWith('Y')) return PACKAGE_META.xtal;
  if (id.startsWith('D')) return PACKAGE_META.led;
  if (id.startsWith('ANT')) return PACKAGE_META.ant;
  return PACKAGE_META.res;
}

function csvCell(val) {
  let s = String(val ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function generateBomCsv(components = [], projectTitle = 'AltiumLab_Board') {
  void projectTitle;
  const groups = new Map();
  for (const c of components) {
    const meta = inferComponentMeta(c);
    const comment = c.val || c.name || c.label || c.id;
    const key = `${comment}__${meta.footprint}`;
    if (!groups.has(key)) {
      groups.set(key, { comment, designators: [], footprint: meta.footprint, lcsc: meta.lcsc });
    }
    groups.get(key).designators.push(c.id);
  }

  // Row 1 must be pure CSV column headers for JLCPCB/PCBWay auto-importers
  const lines = ['Comment,Designator,Footprint,Quantity,LCSC Part #'];
  for (const g of groups.values()) {
    lines.push([
      csvCell(g.comment),
      csvCell(g.designators.join(' ')),
      csvCell(g.footprint),
      g.designators.length,
      csvCell(g.lcsc)
    ].join(','));
  }
  return lines.join('\n') + '\n';
}

const JLCPCB_ROT_OFFSET = {
  'SOT-23-3': 180,
  'SOT-223-3': 270,
  'SOIC-8-EP_3.9x4.9mm': 270,
  'SOIC-8_3.9x4.9mm': 270,
  'LQFP-48_7x7mm': 270,
  'USB-C-SMD-16P': 180
};

export function generateCplCsv(components = []) {
  const lines = ['Designator,Mid X,Mid Y,Layer,Rotation'];
  for (const c of components) {
    // Exclude non-pickable PCB copper trace antennas from SMT Pick-and-Place CPL
    if (c.type === 'ANT' || c.virtual || /PCB_ANT/i.test(String(c.footprint || '')) || /^ANT/i.test(String(c.id || ''))) continue;
    const meta = inferComponentMeta(c);
    const xMm = ((c.x - BOARD_RECT.x) * PX_TO_MM).toFixed(2);
    const yMm = (((BOARD_RECT.y + BOARD_RECT.h) - c.y) * PX_TO_MM).toFixed(2);
    const layer = c.layer === 'bot' ? 'Bottom' : 'Top';
    const offset = JLCPCB_ROT_OFFSET[meta.footprint] || 0;
    const rot = ((((c.rot || 0) + offset) % 360) + 360) % 360;
    lines.push(`${csvCell(c.id)},${xMm}mm,${yMm}mm,${layer},${rot}`);
  }
  return lines.join('\n') + '\n';
}

function toGerberCoord(px, isY = false) {
  const mm = isY
    ? ((BOARD_RECT.y + BOARD_RECT.h) - px) * PX_TO_MM
    : (px - BOARD_RECT.x) * PX_TO_MM;
  return Math.round(mm * 10000);
}

function buildCopperGerber(components, traces, vias, layer, gndPourActive = false, keepoutRect = null) {
  const layerTraces = traces.filter((t) => t.layer === layer && t.points && t.points.length >= 2);

  // Dynamically allocate Gerber apertures matching each trace's actual widthMil
  const widthMap = new Map();
  let nextAperture = 10;
  for (const tr of layerTraces) {
    const wMil = Math.max(4, Number(tr.widthMil) || 12);
    const wMmKey = (wMil * 0.0254).toFixed(4);
    if (!widthMap.has(wMmKey)) {
      widthMap.set(wMmKey, `D${nextAperture++}`);
    }
  }
  if (widthMap.size === 0) {
    widthMap.set('0.3048', `D${nextAperture++}`); // Default 12 mil
  }
  const padAperture = `D${nextAperture++}`;
  const viaAperture = `D${nextAperture++}`;

  const lines = [
    'G04 AltiumLab v16.2 RS-274X Gerber Export (Educational Standard Apertures)*',
    `G04 Layer: ${layer === 'top' ? 'Top Copper (GTL)' : 'Bottom Copper (GBL)'}*`,
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%LPD*%'
  ];
  for (const [wMmStr, dCode] of widthMap.entries()) {
    lines.push(`%AD${dCode}C,${wMmStr}*%`);
  }
  const clearPadAperture = `D${nextAperture++}`;
  const clearViaAperture = `D${nextAperture++}`;
  const clearWidthMap = new Map();
  const POUR_CLEARANCE_MM = 0.25; // 0.25 mm per-side clearance around non-GND features
  if (gndPourActive && layer === 'bot') {
    for (const tr of layerTraces) {
      if (String(tr.net || '').toUpperCase() === 'GND') continue;
      const wMmClear = (Math.max(4, Number(tr.widthMil) || 12) * 0.0254 + 2 * POUR_CLEARANCE_MM).toFixed(4);
      if (!clearWidthMap.has(wMmClear)) clearWidthMap.set(wMmClear, `D${nextAperture++}`);
    }
  }

  lines.push(`%AD${padAperture}C,1.2000*%`);
  lines.push(`%AD${viaAperture}C,0.7000*%`);
  if (gndPourActive && layer === 'bot') {
    lines.push(`%AD${clearPadAperture}C,1.7000*%`);
    lines.push(`%AD${clearViaAperture}C,1.2000*%`);
    for (const [wMmStr, dCode] of clearWidthMap.entries()) {
      lines.push(`%AD${dCode}C,${wMmStr}*%`);
    }
  }
  lines.push('G01*');

  // Optional GND Polygon Pour on bottom copper layer (inset 0.5 mm from board edge) with RS-274X %LPC*% antipad/clearance cutouts
  if (gndPourActive && layer === 'bot') {
    const insetPx = 0.5 / PX_TO_MM;
    const x0 = toGerberCoord(BOARD_RECT.x + insetPx);
    const x1 = toGerberCoord(BOARD_RECT.x + BOARD_RECT.w - insetPx);
    const y0 = toGerberCoord(BOARD_RECT.y + BOARD_RECT.h - insetPx, true);
    const y1 = toGerberCoord(BOARD_RECT.y + insetPx, true);
    lines.push(
      'G04 Bottom GND Polygon Pour (0.5mm Board Edge Keepout)*',
      'G36*',
      `X${x0}Y${y0}D02*`,
      `X${x1}Y${y0}D01*`,
      `X${x1}Y${y1}D01*`,
      `X${x0}Y${y1}D01*`,
      `X${x0}Y${y0}D01*`,
      'G37*'
    );

    const nonGndTraces = layerTraces.filter(tr => String(tr.net || '').toUpperCase() !== 'GND');
    const nonGndVias = vias.filter(v => String(v.net || '').toUpperCase() !== 'GND');
    const nonGndBotPads = [];
    for (const c of components) {
      const isTht = typeof c.tht === 'boolean' ? c.tht : c.type === 'CONN';
      const isBotOrTht = (c.layer || 'top') === 'bot' || isTht;
      if (!isBotOrTht) continue;
      for (const pad of c.pads || []) {
        if (String(pad.net || '').toUpperCase() !== 'GND') nonGndBotPads.push(getPadWorldPos(c, pad));
      }
    }
    if (nonGndTraces.length > 0 || nonGndVias.length > 0 || nonGndBotPads.length > 0 || keepoutRect) {
      lines.push('G04 Clear Polarity Antipad & Trace Clearances (0.25mm per side)*', '%LPC*%');
      for (const tr of nonGndTraces) {
        const wMmClear = (Math.max(4, Number(tr.widthMil) || 12) * 0.0254 + 2 * POUR_CLEARANCE_MM).toFixed(4);
        lines.push(`${clearWidthMap.get(wMmClear)}*`);
        const p0 = tr.points[0];
        lines.push(`X${toGerberCoord(p0.x)}Y${toGerberCoord(p0.y, true)}D02*`);
        for (let i = 1; i < tr.points.length; i++) {
          lines.push(`X${toGerberCoord(tr.points[i].x)}Y${toGerberCoord(tr.points[i].y, true)}D01*`);
        }
      }
      if (nonGndBotPads.length > 0) {
        lines.push(`${clearPadAperture}*`);
        for (const wp of nonGndBotPads) {
          lines.push(`X${toGerberCoord(wp.x)}Y${toGerberCoord(wp.y, true)}D03*`);
        }
      }
      if (nonGndVias.length > 0) {
        lines.push(`${clearViaAperture}*`);
        for (const v of nonGndVias) {
          lines.push(`X${toGerberCoord(v.x)}Y${toGerberCoord(v.y, true)}D03*`);
        }
      }
      if (keepoutRect && keepoutRect.w > 0 && keepoutRect.h > 0) {
        const kx0 = toGerberCoord(keepoutRect.x);
        const kx1 = toGerberCoord(keepoutRect.x + keepoutRect.w);
        const ky0 = toGerberCoord(keepoutRect.y + keepoutRect.h, true);
        const ky1 = toGerberCoord(keepoutRect.y, true);
        lines.push(
          'G04 RF Keepout Copper Void*',
          'G36*',
          `X${kx0}Y${ky0}D02*`,
          `X${kx1}Y${ky0}D01*`,
          `X${kx1}Y${ky1}D01*`,
          `X${kx0}Y${ky1}D01*`,
          `X${kx0}Y${ky0}D01*`,
          'G37*'
        );
      }
      lines.push('%LPD*%');
    }
  }

  for (const tr of layerTraces) {
    const wMil = Math.max(4, Number(tr.widthMil) || 12);
    const dCode = widthMap.get((wMil * 0.0254).toFixed(4));
    lines.push(`${dCode}*`);
    const p0 = tr.points[0];
    lines.push(`X${toGerberCoord(p0.x)}Y${toGerberCoord(p0.y, true)}D02*`);
    for (let i = 1; i < tr.points.length; i++) {
      lines.push(`X${toGerberCoord(tr.points[i].x)}Y${toGerberCoord(tr.points[i].y, true)}D01*`);
    }
  }
  const layerPads = [];
  for (const c of components) {
    const isTht = typeof c.tht === 'boolean' ? c.tht : c.type === 'CONN';
    if (!isTht && (c.layer || 'top') !== layer) continue;
    for (const pad of c.pads || []) {
      layerPads.push({ wp: getPadWorldPos(c, pad), isSmd: !isTht && c.type !== 'ANT' });
    }
  }
  if (layerPads.length > 0) {
    lines.push(`${padAperture}*`);
    for (const p of layerPads) {
      lines.push(`X${toGerberCoord(p.wp.x)}Y${toGerberCoord(p.wp.y, true)}D03*`);
    }
  }
  if (vias.length > 0) {
    lines.push(`${viaAperture}*`);
    for (const v of vias) {
      lines.push(`X${toGerberCoord(v.x)}Y${toGerberCoord(v.y, true)}D03*`);
    }
  }
  lines.push('M02*');
  return { text: lines.join('\n') + '\n', tracesCount: layerTraces.length };
}

function buildSolderMaskGerber(components, layer) {
  const lines = [
    'G04 AltiumLab v16.2 Solder Mask Opening*',
    `G04 Layer: ${layer === 'top' ? 'Top Solder Mask (GTS)' : 'Bottom Solder Mask (GBS)'}*`,
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%LPD*%',
    '%ADD10C,1.3500*%', // Pad + 0.075mm mask expansion per side
    'G01*',
    'D10*'
  ];
  for (const c of components) {
    const isTht = typeof c.tht === 'boolean' ? c.tht : c.type === 'CONN';
    if (!isTht && (c.layer || 'top') !== layer) continue;
    for (const pad of c.pads || []) {
      const wp = getPadWorldPos(c, pad);
      lines.push(`X${toGerberCoord(wp.x)}Y${toGerberCoord(wp.y, true)}D03*`);
    }
  }
  lines.push('M02*');
  return lines.join('\n') + '\n';
}

function buildOutlineGerber() {
  const x0 = toGerberCoord(BOARD_RECT.x);
  const y0 = toGerberCoord(BOARD_RECT.y + BOARD_RECT.h, true);
  const x1 = toGerberCoord(BOARD_RECT.x + BOARD_RECT.w);
  const y1 = toGerberCoord(BOARD_RECT.y, true);
  return [
    'G04 AltiumLab v16.2 Board Outline (Edge.Cuts / GKO)*',
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%LPD*%',
    '%ADD10C,0.1500*%',
    'G01*',
    'D10*',
    `X${x0}Y${y0}D02*`,
    `X${x1}Y${y0}D01*`,
    `X${x1}Y${y1}D01*`,
    `X${x0}Y${y1}D01*`,
    `X${x0}Y${y0}D01*`,
    'M02*'
  ].join('\n') + '\n';
}

function buildSilkscreenGerber(components) {
  const lines = [
    'G04 AltiumLab v16.2 Top Silkscreen (GTO)*',
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%LPD*%',
    '%ADD10C,0.1500*%',
    'G01*',
    'D10*'
  ];
  for (const c of components) {
    if ((c.layer || 'top') !== 'top') continue;
    const hw = (c.w || 34) / 2;
    const hh = (c.h || 20) / 2;
    const rad = ((c.rot || 0) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const corners = [
      { dx: -hw, dy: hh },
      { dx: hw, dy: hh },
      { dx: hw, dy: -hh },
      { dx: -hw, dy: -hh }
    ].map(({ dx, dy }) => ({
      x: toGerberCoord(c.x + dx * cos - dy * sin),
      y: toGerberCoord(c.y + dx * sin + dy * cos, true)
    }));
    lines.push(
      `X${corners[0].x}Y${corners[0].y}D02*`,
      `X${corners[1].x}Y${corners[1].y}D01*`,
      `X${corners[2].x}Y${corners[2].y}D01*`,
      `X${corners[3].x}Y${corners[3].y}D01*`,
      `X${corners[0].x}Y${corners[0].y}D01*`
    );
  }
  lines.push('M02*');
  return lines.join('\n') + '\n';
}

function buildDrillExcellon(vias, components = []) {
  const thtPads = [];
  for (const c of components || []) {
    const isTht = typeof c?.tht === 'boolean' ? c.tht : c?.type === 'CONN';
    if (!isTht) continue;
    for (const pad of c.pads || []) {
      thtPads.push(getPadWorldPos(c, pad));
    }
  }
  const lines = ['M48', ';FILE_FORMAT=3:3', 'METRIC,000.000', 'T01C0.300'];
  if (thtPads.length > 0) lines.push('T02C1.000');
  lines.push('%', 'G90', 'G05', 'T01');
  for (const v of vias || []) {
    const xMm = ((v.x - BOARD_RECT.x) * PX_TO_MM).toFixed(3);
    const yMm = (((BOARD_RECT.y + BOARD_RECT.h) - v.y) * PX_TO_MM).toFixed(3);
    lines.push(`X${xMm}Y${yMm}`);
  }
  if (thtPads.length > 0) {
    lines.push('T02');
    for (const wp of thtPads) {
      const xMm = ((wp.x - BOARD_RECT.x) * PX_TO_MM).toFixed(3);
      const yMm = (((BOARD_RECT.y + BOARD_RECT.h) - wp.y) * PX_TO_MM).toFixed(3);
      lines.push(`X${xMm}Y${yMm}`);
    }
  }
  lines.push('M30');
  return lines.join('\n') + '\n';
}

export function generateGerberBundle(components = [], traces = [], vias = [], layer = 'top', options = {}) {
  const gndPourActive = Boolean(options?.gndPourActive);
  const keepoutRect = options?.keepoutRect || null;
  const top = buildCopperGerber(components, traces, vias, 'top', gndPourActive, keepoutRect);
  const bot = buildCopperGerber(components, traces, vias, 'bot', gndPourActive, keepoutRect);
  const drill = buildDrillExcellon(vias, components);
  return {
    gerber: layer === 'bot' ? bot.text : top.text,
    drill,
    layers: {
      gtl: top.text,
      gbl: bot.text,
      gko: buildOutlineGerber(),
      gts: buildSolderMaskGerber(components, 'top'),
      gbs: buildSolderMaskGerber(components, 'bot'),
      gto: buildSilkscreenGerber(components),
      drl: drill
    },
    stats: {
      tracesCount: layer === 'bot' ? bot.tracesCount : top.tracesCount,
      totalTracesCount: top.tracesCount + bot.tracesCount,
      viasCount: vias.length,
      componentsCount: components.length,
      layerCount: 7,
      gndPourActive
    }
  };
}

// Pure JS IEEE 802.3 CRC-32 + Spec-Compliant Store-Mode ZIP Packager (Zero external deps)
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function createZipUint8Array(fileEntries) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of fileEntries) {
    const nameBytes = enc.encode(name);
    const dataBytes = content instanceof Uint8Array ? content : enc.encode(String(content));
    const crc = crc32(dataBytes);
    const len = dataBytes.length;

    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true);         // Version needed
    lv.setUint16(6, 0, true);          // Flags
    lv.setUint16(8, 0, true);          // Method: 0 (STORE)
    lv.setUint16(10, 0, true);         // Mod time
    lv.setUint16(12, 0x5621, true);    // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, len, true);
    lv.setUint32(22, len, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5621, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, len, true);
    cv.setUint32(24, len, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + len;
  }

  const cdSize = centralParts.reduce((a, b) => a + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, fileEntries.length, true);
  ev.setUint16(10, fileEntries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + cdSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

export function generateGerberZip(components = [], traces = [], vias = [], prefix = 'AltiumLab', options = {}) {
  const bundle = generateGerberBundle(components, traces, vias, 'top', options);
  const files = [
    { name: `${prefix}-TopCopper.gtl`, content: bundle.layers.gtl },
    { name: `${prefix}-BottomCopper.gbl`, content: bundle.layers.gbl },
    { name: `${prefix}-BoardOutline.gko`, content: bundle.layers.gko },
    { name: `${prefix}-TopSolderMask.gts`, content: bundle.layers.gts },
    { name: `${prefix}-BottomSolderMask.gbs`, content: bundle.layers.gbs },
    { name: `${prefix}-TopSilkscreen.gto`, content: bundle.layers.gto },
    { name: `${prefix}-Drill.drl`, content: bundle.layers.drl }
  ];
  return {
    bytes: createZipUint8Array(files),
    fileNames: files.map((f) => f.name),
    stats: bundle.stats
  };
}

export function computeMaxComponentHeightMm(components = []) {
  let maxH = 0;
  let tallestId = '—';
  for (const c of components) {
    const h = inferComponentMeta(c).heightMm;
    if (h > maxH) {
      maxH = h;
      tallestId = c.id;
    }
  }
  return { maxHeightMm: maxH, tallestId, boardThicknessMm: 1.6, totalStackMm: +(maxH + 1.6).toFixed(2) };
}
