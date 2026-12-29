// Phase 3 & v11.0 Step 2: Manufacturing Output Engine
// JLCPCB BOM CSV, Pick-and-Place CPL CSV, Full 7-Layer RS-274X Gerber + Excellon Drill & Single-File ZIP Packager

import { BOARD_RECT, PX_TO_MM, getPadWorldPos } from './cad_geometry.js';

const PACKAGE_META = {
  mcu:      { footprint: 'LQFP-48_7x7mm',     lcsc: 'C8734',    heightMm: 1.6 },
  ic:       { footprint: 'SOIC-8_3.9x4.9mm',  lcsc: 'C9865',    heightMm: 1.75 },
  ldo:      { footprint: 'SOT-223-3',         lcsc: 'C6186',    heightMm: 1.8 },
  inductor: { footprint: 'IND_SMD_6x6mm',     lcsc: 'C167220',  heightMm: 4.5 },
  usb:      { footprint: 'USB-C-SMD-16P',     lcsc: 'C2765186', heightMm: 3.2 },
  conn:     { footprint: 'HDR_1x2_2.54mm',    lcsc: 'C492401',  heightMm: 6.0 },
  xtal:     { footprint: 'HC-49S_SMD',        lcsc: 'C115962',  heightMm: 1.2 },
  led:      { footprint: 'LED_0603',          lcsc: 'C2286',    heightMm: 0.8 },
  cap:      { footprint: 'C_0603',            lcsc: 'C14663',   heightMm: 0.55 },
  res:      { footprint: 'R_0603',            lcsc: 'C22775',   heightMm: 0.55 },
  tvs:      { footprint: 'SOD-323',           lcsc: 'C113031',  heightMm: 1.1 },
  ant:      { footprint: 'PCB_ANT_2.4GHz',    lcsc: 'N/A',      heightMm: 0.05 }
};

export function inferComponentMeta(comp) {
  const kind = (comp.kind || comp.type || '').toLowerCase();
  const id = (comp.id || '').toUpperCase();
  if (PACKAGE_META[kind]) return PACKAGE_META[kind];
  if (id.startsWith('U')) return PACKAGE_META.mcu;
  if (id.startsWith('J')) return PACKAGE_META.conn;
  if (id.startsWith('L')) return PACKAGE_META.inductor;
  if (id.startsWith('Y')) return PACKAGE_META.xtal;
  if (id.startsWith('D')) return PACKAGE_META.led;
  if (id.startsWith('C')) return PACKAGE_META.cap;
  if (id.startsWith('ANT')) return PACKAGE_META.ant;
  return PACKAGE_META.res;
}

function csvCell(val) {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function generateBomCsv(components = [], projectTitle = 'AltiumLab_Board') {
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

  const lines = [
    `# AltiumLab v12.0 BOM — ${projectTitle}`,
    'Comment,Designator,Footprint,Quantity,LCSC Part #'
  ];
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

export function generateCplCsv(components = []) {
  const lines = ['Designator,Mid X,Mid Y,Layer,Rotation'];
  for (const c of components) {
    const xMm = ((c.x - BOARD_RECT.x) * PX_TO_MM).toFixed(2);
    const yMm = (((BOARD_RECT.y + BOARD_RECT.h) - c.y) * PX_TO_MM).toFixed(2);
    const layer = c.layer === 'bot' ? 'Bottom' : 'Top';
    const rot = (((c.rot || 0) % 360) + 360) % 360;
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

function buildCopperGerber(components, traces, vias, layer) {
  const lines = [
    'G04 AltiumLab v12.0 RS-274X Gerber Export*',
    `G04 Layer: ${layer === 'top' ? 'Top Copper (GTL)' : 'Bottom Copper (GBL)'}*`,
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%ADD10C,0.3000*%',
    '%ADD11C,0.6350*%',
    '%ADD12C,1.2000*%',
    '%ADD13C,0.7000*%',
    'G01*'
  ];
  const layerTraces = traces.filter((t) => t.layer === layer && t.points && t.points.length >= 2);
  for (const tr of layerTraces) {
    lines.push((tr.widthMil || 12) >= 20 ? 'D11*' : 'D10*');
    const p0 = tr.points[0];
    lines.push(`X${toGerberCoord(p0.x)}Y${toGerberCoord(p0.y, true)}D02*`);
    for (let i = 1; i < tr.points.length; i++) {
      lines.push(`X${toGerberCoord(tr.points[i].x)}Y${toGerberCoord(tr.points[i].y, true)}D01*`);
    }
  }
  lines.push('D12*');
  for (const c of components) {
    if ((c.layer || 'top') !== layer) continue;
    for (const pad of c.pads || []) {
      const wp = getPadWorldPos(c, pad);
      lines.push(`X${toGerberCoord(wp.x)}Y${toGerberCoord(wp.y, true)}D03*`);
    }
  }
  if (vias.length > 0) {
    lines.push('D13*');
    for (const v of vias) {
      lines.push(`X${toGerberCoord(v.x)}Y${toGerberCoord(v.y, true)}D03*`);
    }
  }
  lines.push('M02*');
  return { text: lines.join('\n') + '\n', tracesCount: layerTraces.length };
}

function buildSolderMaskGerber(components, layer) {
  const lines = [
    'G04 AltiumLab v12.0 Solder Mask Opening*',
    `G04 Layer: ${layer === 'top' ? 'Top Solder Mask (GTS)' : 'Bottom Solder Mask (GBS)'}*`,
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%ADD10C,1.3500*%', // Pad + 0.075mm mask expansion per side
    'D10*'
  ];
  for (const c of components) {
    if ((c.layer || 'top') !== layer) continue;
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
    'G04 AltiumLab v12.0 Board Outline (Edge.Cuts / GKO)*',
    '%MOMM*%',
    '%FSLAX44Y44*%',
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
    'G04 AltiumLab v12.0 Top Silkscreen (GTO)*',
    '%MOMM*%',
    '%FSLAX44Y44*%',
    '%ADD10C,0.1500*%',
    'G01*',
    'D10*'
  ];
  for (const c of components) {
    if ((c.layer || 'top') !== 'top') continue;
    const hw = (c.w || 34) / 2;
    const hh = (c.h || 20) / 2;
    const x0 = toGerberCoord(c.x - hw);
    const x1 = toGerberCoord(c.x + hw);
    const y0 = toGerberCoord(c.y + hh, true);
    const y1 = toGerberCoord(c.y - hh, true);
    lines.push(`X${x0}Y${y0}D02*`, `X${x1}Y${y0}D01*`, `X${x1}Y${y1}D01*`, `X${x0}Y${y1}D01*`, `X${x0}Y${y0}D01*`);
  }
  lines.push('M02*');
  return lines.join('\n') + '\n';
}

function buildDrillExcellon(vias) {
  const lines = ['M48', 'METRIC,TZ', 'T01C0.300', '%', 'T01'];
  for (const v of vias) {
    const xMm = ((v.x - BOARD_RECT.x) * PX_TO_MM).toFixed(3);
    const yMm = (((BOARD_RECT.y + BOARD_RECT.h) - v.y) * PX_TO_MM).toFixed(3);
    lines.push(`X${xMm}Y${yMm}`);
  }
  lines.push('M30');
  return lines.join('\n') + '\n';
}

export function generateGerberBundle(components = [], traces = [], vias = [], layer = 'top') {
  const top = buildCopperGerber(components, traces, vias, 'top');
  const bot = buildCopperGerber(components, traces, vias, 'bot');
  const drill = buildDrillExcellon(vias);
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
      layerCount: 7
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

export function generateGerberZip(components = [], traces = [], vias = [], prefix = 'AltiumLab') {
  const bundle = generateGerberBundle(components, traces, vias, 'top');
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
