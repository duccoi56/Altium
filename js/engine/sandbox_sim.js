// Pure Interactive Electronics Sandbox Simulators & Real-World Component Decoders (Zero DOM)

export function simulateDcLed({ vSupply = 5, rOhm = 330, ledVf = 2.0, ledMaxMa = 25 }) {
  const v = Math.max(0, Number(vSupply) || 0);
  const r = Math.max(0.1, Number(rOhm) || 0.1);
  const vf = Math.max(0, Number(ledVf) || 2.0);
  const maxMa = Math.max(5, Number(ledMaxMa) || 25);

  if (v <= vf) {
    return {
      vSupply: v, rOhm: r, iMa: 0, vRes: 0, vLed: v,
      pResMw: 0, pLedMw: 0, brightness: 0, electronSpeed: 0,
      status: 'off',
      msg: `Nguồn ${v.toFixed(1)}V chưa vượt ngưỡng mở V_f (${vf.toFixed(1)}V) của LED → dòng I = 0 mA, LED tắt.`
    };
  }

  const vRes = v - vf;
  const iAmp = vRes / r;
  const iMa = iAmp * 1000;
  const pResMw = vRes * iMa;
  const pLedMw = vf * iMa;

  let status = 'optimal';
  let msg = '';
  if (iMa > maxMa) {
    status = 'burned';
    msg = `QUÁ DÒNG (${iMa.toFixed(1)} mA > ${maxMa} mA)! LED BỐC KHÓI CHÁY NGAY — hãy tăng điện trở R hoặc giảm áp nguồn!`;
  } else if (iMa > maxMa * 0.75) {
    status = 'bright';
    msg = `Sáng rất mạnh (${iMa.toFixed(1)} mA) — gần sát ngưỡng tối đa ${maxMa} mA, nên tăng nhẹ điện trở để bền hơn.`;
  } else if (iMa >= 3) {
    status = 'optimal';
    msg = `Hoạt động chuẩn đẹp (${iMa.toFixed(1)} mA)! Công suất điện trở P_R = ${pResMw.toFixed(1)} mW (gói 0603 chịu 100 mW).`;
  } else {
    status = 'dim';
    msg = `Dòng rất nhỏ (${iMa.toFixed(2)} mA) — LED sáng mờ (tiết kiệm pin cho mạch chạy pin).`;
  }

  const brightness = status === 'burned' ? 0 : Math.min(1, Math.max(0.08, iMa / 15));
  const electronSpeed = status === 'burned' ? 0 : Math.min(10, Math.max(0.6, iMa / 2.5));

  return { vSupply: v, rOhm: r, iMa, vRes, vLed: vf, pResMw, pLedMw, brightness, electronSpeed, status, msg };
}

export function simulateSeriesParallel({ mode = 'series', vSupply = 12, r1Ohm = 1000, r2Ohm = 2000 }) {
  const v = Math.max(0, Number(vSupply) || 0);
  const r1 = Math.max(1, Number(r1Ohm) || 1);
  const r2 = Math.max(1, Number(r2Ohm) || 1);

  if (mode === 'series') {
    const rEq = r1 + r2;
    const iMa = (v / rEq) * 1000;
    const v1 = v * (r1 / rEq);
    const v2 = v * (r2 / rEq);
    return {
      mode, rEq, iTotalMa: iMa, i1Ma: iMa, i2Ma: iMa, v1, v2,
      pTotalMw: v * iMa,
      rule: 'Mắc nối tiếp: R_tđ = R1 + R2 • Dòng điện bằng nhau (I1 = I2) • Điện áp chia tỉ lệ thuận với R!'
    };
  }
  const rEq = (r1 * r2) / (r1 + r2);
  const i1Ma = (v / r1) * 1000;
  const i2Ma = (v / r2) * 1000;
  const iTotalMa = i1Ma + i2Ma;
  return {
    mode, rEq, iTotalMa, i1Ma, i2Ma, v1: v, v2: v,
    pTotalMw: v * iTotalMa,
    rule: 'Mắc song song: R_tđ = (R1×R2)/(R1+R2) luôn NHỎ hơn cả R1 và R2 • Điện áp bằng nhau • Dòng chia nhánh (R nhỏ dòng lớn)!'
  };
}

export function simulateRcCurve({ rK = 10, cUf = 100, vSupply = 5, mode = 'charge' }) {
  const R = Math.max(0.1, Number(rK) || 10) * 1e3;
  const C = Math.max(0.01, Number(cUf) || 100) * 1e-6;
  const v = Math.max(0.5, Number(vSupply) || 5);
  const tauSec = R * C;
  const points = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const k = (i / steps) * 5; // 0 to 5 tau
    const vc = mode === 'charge' ? v * (1 - Math.exp(-k)) : v * Math.exp(-k);
    points.push({ tauMultiple: k, tSec: k * tauSec, vc });
  }
  return {
    tauSec,
    tauMs: tauSec * 1000,
    vAt1Tau: mode === 'charge' ? v * (1 - Math.exp(-1)) : v * Math.exp(-1),
    vAt3Tau: mode === 'charge' ? v * (1 - Math.exp(-3)) : v * Math.exp(-3),
    points
  };
}

export const RESISTOR_COLORS = [
  { id: 'black',  name: 'Đen',   digit: 0, mult: 1,        tol: null, hex: '#1e293b' },
  { id: 'brown',  name: 'Nâu',   digit: 1, mult: 10,       tol: 1,    hex: '#78350f' },
  { id: 'red',    name: 'Đỏ',    digit: 2, mult: 100,      tol: 2,    hex: '#dc2626' },
  { id: 'orange', name: 'Cam',   digit: 3, mult: 1e3,      tol: null, hex: '#f97316' },
  { id: 'yellow', name: 'Vàng',  digit: 4, mult: 1e4,      tol: null, hex: '#eab308' },
  { id: 'green',  name: 'Lục',   digit: 5, mult: 1e5,      tol: 0.5,  hex: '#16a34a' },
  { id: 'blue',   name: 'Lam',   digit: 6, mult: 1e6,      tol: 0.25, hex: '#2563eb' },
  { id: 'violet', name: 'Tím',   digit: 7, mult: 1e7,      tol: 0.1,  hex: '#7c3aed' },
  { id: 'grey',   name: 'Xám',   digit: 8, mult: null,     tol: null, hex: '#64748b' },
  { id: 'white',  name: 'Trắng', digit: 9, mult: null,     tol: null, hex: '#f8fafc' },
  { id: 'gold',   name: 'Nhũ vàng', digit: null, mult: 0.1, tol: 5,   hex: '#ca8a04' },
  { id: 'silver', name: 'Nhũ bạc',  digit: null, mult: 0.01, tol: 10, hex: '#94a3b8' }
];

export function decodeResistorColor4({ b1 = 'brown', b2 = 'black', mult = 'red', tol = 'gold' }) {
  const c1 = RESISTOR_COLORS.find(c => c.id === b1) || RESISTOR_COLORS[1];
  const c2 = RESISTOR_COLORS.find(c => c.id === b2) || RESISTOR_COLORS[0];
  const cm = RESISTOR_COLORS.find(c => c.id === mult) || RESISTOR_COLORS[2];
  const ct = RESISTOR_COLORS.find(c => c.id === tol) || RESISTOR_COLORS[10];
  const ohms = ((c1.digit ?? 1) * 10 + (c2.digit ?? 0)) * (cm.mult ?? 1);
  return { ohms, tolPct: ct.tol ?? 5 };
}

export function decodeSmdResistor(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, error: 'Nhập mã trở dán (vd: 103, 472, 4R7, 1002).' };
  if (/^0+$/.test(code) || code === '0R0') return { valid: true, ohms: 0, explain: 'Điện trở 0 Ω (Jumper nối mạch/cô lập debug).' };

  // R-notation: e.g. 4R7 = 4.7 Ω, R10 = 0.10 Ω, 2K2 = 2.2 kΩ
  const rMatch = code.match(/^(\d*)([RKM])(\d+)$/);
  if (rMatch) {
    const num = parseFloat(`${rMatch[1] || '0'}.${rMatch[3]}`);
    const scale = rMatch[2] === 'K' ? 1e3 : rMatch[2] === 'M' ? 1e6 : 1;
    const ohms = num * scale;
    return { valid: true, ohms, explain: `Chữ "${rMatch[2]}" đóng vai trò dấu thập phân → ${num} ${rMatch[2] === 'R' ? 'Ω' : rMatch[2] + 'Ω'}.` };
  }
  // 3-digit EIA: AB × 10^C
  if (/^\d{3}$/.test(code)) {
    const sig = parseInt(code.slice(0, 2), 10);
    const exp = parseInt(code[2], 10);
    const ohms = sig * Math.pow(10, exp);
    return { valid: true, ohms, explain: `Mã 3 số (5%): ${sig} × 10^${exp} Ω.` };
  }
  // 4-digit EIA: ABC × 10^D
  if (/^\d{4}$/.test(code)) {
    const sig = parseInt(code.slice(0, 3), 10);
    const exp = parseInt(code[3], 10);
    const ohms = sig * Math.pow(10, exp);
    return { valid: true, ohms, explain: `Mã 4 số (1% chính xác): ${sig} × 10^${exp} Ω.` };
  }
  return { valid: false, error: `Mã "${code}" chưa đúng chuẩn SMD (thử: 103, 472, 331, 4R7, 1002).` };
}

export function decodeCapCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (/^\d{3}$/.test(code)) {
    const sig = parseInt(code.slice(0, 2), 10);
    const exp = parseInt(code[2], 10);
    const pf = sig * Math.pow(10, exp);
    return {
      valid: true,
      pf,
      nf: pf / 1e3,
      uf: pf / 1e6,
      explain: `Mã tụ gốm 3 số (đơn vị gốc pF): ${sig} × 10^${exp} pF = ${pf.toLocaleString('en-US')} pF.`
    };
  }
  return { valid: false, error: 'Nhập mã tụ 3 chữ số (vd: 104 = 100nF, 105 = 1µF, 220 = 22pF, 473 = 47nF).' };
}

export function convertUnit({ value = 100, fromUnit = 'nF', group = 'cap' }) {
  const v = Number(value) || 0;
  if (group === 'cap') {
    const toPf = { pF: 1, nF: 1e3, uF: 1e6 };
    const pf = v * (toPf[fromUnit] || 1);
    return { pF: pf, nF: pf / 1e3, uF: pf / 1e6 };
  }
  if (group === 'curr') {
    const toUa = { uA: 1, mA: 1e3, A: 1e6 };
    const ua = v * (toUa[fromUnit] || 1);
    return { uA: ua, mA: ua / 1e3, A: ua / 1e6 };
  }
  const toOhm = { mOhm: 1e-3, Ohm: 1, kOhm: 1e3, MOhm: 1e6 };
  const ohm = v * (toOhm[fromUnit] || 1);
  return { mOhm: ohm * 1e3, Ohm: ohm, kOhm: ohm / 1e3, MOhm: ohm / 1e6 };
}

// Li-ion Battery Runtime & System Power Budget Calculators
export function computeBatteryRuntime({ capacityMah = 2000, activeMa = 80, sleepMa = 0.05, activeDutyPct = 10, usableFactor = 0.85 }) {
  const cap = Math.max(10, Number(capacityMah) || 1000);
  const act = Math.max(0, Number(activeMa) || 0);
  const slp = Math.max(0, Number(sleepMa) || 0);
  const duty = Math.max(0, Math.min(100, Number(activeDutyPct) || 0)) / 100;
  const avgMa = act * duty + slp * (1 - duty);
  const effectiveMah = cap * usableFactor;
  const hours = avgMa > 0 ? effectiveMah / avgMa : 0;
  const days = hours / 24;
  return { avgMa, effectiveMah, hours, days };
}

export function computePowerBudget(loads) {
  // loads: [{ name, railV, avgMa, peakMa }]
  const byRail = {};
  let totalAvgW = 0;
  let totalPeakW = 0;
  for (const l of (loads || [])) {
    const v = Number(l.railV) || 3.3;
    const avg = Math.max(0, Number(l.avgMa) || 0);
    const pk = Math.max(avg, Number(l.peakMa) || avg);
    const key = `${v}V`;
    if (!byRail[key]) byRail[key] = { railV: v, avgMa: 0, peakMa: 0 };
    byRail[key].avgMa += avg;
    byRail[key].peakMa += pk;
    totalAvgW += (v * avg) / 1000;
    totalPeakW += (v * pk) / 1000;
  }
  // Recommended adapter/regulator capacity with 30% safety margin + 88% converter efficiency
  const recInputW = (totalPeakW / 0.88) * 1.3;
  return { byRail, totalAvgW, totalPeakW, recInputW };
}
