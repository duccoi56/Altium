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
  if (cm.mult == null) return { valid: false, ohms: NaN, tolPct: ct.tol ?? 5, error: 'Màu vòng nhân không hợp lệ.' };
  const ohms = ((c1.digit ?? 1) * 10 + (c2.digit ?? 0)) * cm.mult;
  return { ohms, tolPct: ct.tol ?? 5 };
}


const EIA96_BASE = [
  100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,
  147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,
  215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,
  316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,
  464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,
  681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976
];
const EIA96_MULT = {
  Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1,
  A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000
};

export function decodeSmdResistor(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, error: 'Nhập mã trở dán (vd: 103, 472, 4R7, 1002).' };
  if (/^0+$/.test(code) || code === '0R0') return { valid: true, ohms: 0, explain: 'Điện trở 0 Ω (Jumper nối mạch/cô lập debug).' };

  // EIA-96 1% SMD resistor code (e.g., 01C = 10k, 68X = 49.9 Ohm, 47B = 3.01k)
  const eiaMatch = code.match(/^(0[1-9]|[1-8][0-9]|9[0-6])([ZYRXSABHCDEF])$/);
  if (eiaMatch) {
    const base = EIA96_BASE[parseInt(eiaMatch[1], 10) - 1];
    const mult = EIA96_MULT[eiaMatch[2]];
    const ohms = +(base * mult).toPrecision(4);
    return {
      valid: true,
      ohms,
      tolPct: 1,
      standard: 'EIA-96',
      explain: `Chuẩn EIA-96 (1%): mã ${eiaMatch[1]} = ${base}, hệ số ${eiaMatch[2]} (×${mult}) → ${ohms} Ω.`
    };
  }

  // R-notation: e.g. 4R7 = 4.7 Ω, R10 = 0.10 Ω, 2K2 = 2.2 kΩ, 10R = 10 Ω, 1K = 1 kΩ
  const rMatch = code.match(/^(\d*)([RKM])(\d*)$/);
  if (rMatch && (rMatch[1] || rMatch[3])) {
    const num = parseFloat(`${rMatch[1] || '0'}.${rMatch[3] || '0'}`);
    const scale = rMatch[2] === 'K' ? 1e3 : rMatch[2] === 'M' ? 1e6 : 1;
    const ohms = num * scale;
    return { valid: true, ohms, explain: `Chữ "${rMatch[2]}" đóng vai trò dấu thập phân/đơn vị → ${num} ${rMatch[2] === 'R' ? 'Ω' : rMatch[2] + 'Ω'}.` };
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
  const rawCap = Number(capacityMah);
  const cap = Number.isFinite(rawCap) ? Math.max(0, rawCap) : 1000;
  const act = Math.max(0, Number(activeMa) || 0);
  const slp = Math.max(0, Number(sleepMa) || 0);
  const duty = Math.max(0, Math.min(100, Number(activeDutyPct) || 0)) / 100;
  const avgMa = act * duty + slp * (1 - duty);
  const safeUsable = Math.max(0.1, Math.min(1, Number.isFinite(Number(usableFactor)) && Number(usableFactor) > 0 ? Number(usableFactor) : 0.85));
  const effectiveMah = cap * safeUsable;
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

// ==================== V5: PWM + MOSFET + FLYBACK SIMULATOR ====================
export function simulatePwmMosfet({ vSupply = 12, dutyPct = 60, freqHz = 1000, hasFlyback = true, mosfetType = 'logic' }) {
  const v = Math.max(3, Number(vSupply) || 12);
  const duty = Math.max(0, Math.min(100, Number(dutyPct) || 0));
  const f = Math.max(50, Number(freqHz) || 1000);
  const rLoadOhm = 12; // 12V / 1A fan coil
  const rdsOn = mosfetType === 'logic' ? 0.05 : 10.5; // Logic-level AO3400A @ 3.3V vs IRF540N @ 3.3V linear overheat!
  const vAvg = v * (duty / 100);
  const iPeakAmp = duty <= 0 ? 0 : v / (rLoadOhm + rdsOn);
  const iAvgAmp = iPeakAmp * (duty / 100);
  const pMosW = (iPeakAmp * iPeakAmp) * rdsOn * (duty / 100);
  const periodMs = 1000 / f;

  // Inductive kickback spike on turn-off when Duty is switching (0 < duty < 100)
  const isSwitching = duty > 0 && duty < 100;
  const vSpike = !isSwitching ? v : (hasFlyback ? v + 0.35 : v + 78);
  const vDsMax = mosfetType === 'logic' ? 30 : 100;

  let status = 'ok';
  let msg = '';
  if (mosfetType !== 'logic' && duty > 0 && pMosW > 0.25) {
    status = 'overheat';
    msg = `NGUY HIỂM QUÁ NHIỆT! MOSFET chuẩn (IRF540N) chỉ mở nửa vời ở chân MCU 3.3V (giả định minh họa R_DS ≈ ${rdsOn}Ω) → đốt ${pMosW.toFixed(2)}W làm bỏng tay & quạt quay yếu!`;
  } else if (isSwitching && !hasFlyback && vSpike > vDsMax) {
    status = 'breakdown';
    msg = `CHẾT CHẬP MOSFET! Tắt Diode Flyback khiến cuộn dây quạt phóng gai áp ngược minh họa +${vSpike.toFixed(0)}V > ngưỡng V_DS(max) ${vDsMax}V của AO3400A!`;
  } else if (duty === 0) {
    status = 'off';
    msg = 'Duty = 0% (PWM luôn ở mức 0V) → MOSFET khóa hoàn toàn, quạt dừng, dòng tải = 0 mA.';
  } else if (!hasFlyback && duty === 100) {
    status = 'ok';
    msg = `Đang cấp 100% DC liên tục (V_avg = ${vAvg.toFixed(1)}V, MOSFET mát ${(pMosW * 1000).toFixed(0)} mW) nên chưa xuất hiện gai áp đóng cắt. Tuy nhiên vẫn BẮT BUỘC lắp Diode Flyback để bảo vệ MOSFET khi tắt tải!`;
  } else {
    status = 'ok';
    msg = `Chạy chuẩn đẹp! Áp trung bình V_avg = ${vAvg.toFixed(1)}V (tốc độ quạt ${duty}%), MOSFET mát rượi (${(pMosW * 1000).toFixed(0)} mW), Diode Flyback kẹp gọn gai áp ở ${vSpike.toFixed(1)}V.`;
  }

  return { vSupply: v, duty, freqHz: f, periodMs, vAvg, iAvgAmp, iPeakAmp, pMosW, vSpike, vDsMax, hasFlyback, mosfetType, status, msg };
}

// ==================== V5: VOLTAGE DIVIDER LOADING & PULL-UP SIMULATOR ====================
export function simulateDividerPullup({ mode = 'pullup', vcc = 3.3, r1K = 30, r2K = 10, rLoadK = 1000, btnPressed = false, hasPullup = true }) {
  const rawVcc = Number(vcc);
  const vSupply = Number.isFinite(rawVcc) ? Math.max(0, rawVcc) : 3.3;
  if (mode === 'pullup') {
    if (btnPressed) {
      return {
        mode: 'pullup',
        vPin: 0,
        logic: 'LOW (0)',
        iPullMa: hasPullup ? (vSupply / 10) : 0,
        status: 'low',
        msg: 'Đang BẤM nút: chân GPIO nối thẳng xuống GND (0V) → MCU đọc chắc chắn mức 0 (LOW).' + (hasPullup ? ` Dòng qua trở Pull-up 10kΩ chỉ ${(vSupply / 10).toFixed(2)} mA rất an toàn.` : '')
      };
    }
    if (!hasPullup) {
      return {
        mode: 'pullup',
        vPin: null,
        logic: 'NHIỄU THẢ NỔI (FLOATING!)',
        iPullMa: 0,
        status: 'floating',
        msg: 'NGUY HIỂM! Nhả nút mà KHÔNG có trở Pull-up: chân GPIO hở lơ lửng như chiếc ăng-ten, điện áp nhảy loạn 0.6V–2.4V khiến MCU nhận bấm nút ảo liên tục!'
      };
    }
    return {
      mode: 'pullup',
      vPin: vSupply,
      logic: 'HIGH (1)',
      iPullMa: 0,
      status: 'high',
      msg: `Đang NHẢ nút có Pull-up 10kΩ: chân GPIO được kéo chắc chắn lên +${vSupply.toFixed(1)}V → MCU đọc mức 1 (HIGH) tuyệt đối ổn định.`
    };
  }

  const r1 = Math.max(0.1, Number(r1K) || 30);
  const r2 = Math.max(0.1, Number(r2K) || 10);
  const rl = Math.max(1, Number(rLoadK) || 1000);
  const vin = (vcc !== '' && vcc !== null && vcc !== undefined && Number.isFinite(Number(vcc))) ? Math.max(0, Number(vcc)) : 12;
  const vIdeal = vin * (r2 / (r1 + r2));
  const r2Eff = (r2 * rl) / (r2 + rl);
  const vLoaded = vin * (r2Eff / (r1 + r2Eff));
  const rThK = (r1 * r2) / (r1 + r2);
  const errPct = vIdeal > 0 ? Math.abs((vLoaded - vIdeal) / vIdeal) * 100 : 0;
  const status = errPct > 5 || rThK > 10 ? 'warn' : 'ok';
  const msg = status === 'warn'
    ? `Cảnh báo Loading Effect / Trở kháng cao! R_th = ${rThK.toFixed(1)} kΩ (> 10 kΩ) hoặc tải làm sụt áp lệch ${errPct.toFixed(1)}% (${vLoaded.toFixed(2)}V thay vì ${vIdeal.toFixed(2)}V). Hãy giảm cặp R1/R2 hoặc thêm Op-Amp Buffer!`
    : `Cầu phân áp chuẩn đẹp! V_out = ${vLoaded.toFixed(2)}V (sai lệch tải chỉ ${errPct.toFixed(1)}%), R_th = ${rThK.toFixed(1)} kΩ ≤ 10 kΩ đạt chuẩn nối thẳng ADC.`;
  return { mode: 'divider', vin, vIdeal, vLoaded, rThK, errPct, status, msg };
}

// ==================== V5: UART / I2C / SPI PROTOCOL WAVEFORM GENERATOR ====================
export function generateProtocolWaveforms({ protocol = 'uart', byteVal = 0x41 }) {
  const b = Math.max(0, Math.min(255, Number(byteVal) & 0xff));
  const bin8 = b.toString(2).padStart(8, '0');
  const hex2 = '0x' + b.toString(16).toUpperCase().padStart(2, '0');
  const ascii = (b >= 32 && b <= 126) ? String.fromCharCode(b) : 'CTRL';

  if (protocol === 'uart') {
    // UART 8N1: Idle(1), Start(0), LSB->MSB D0..D7, Stop(1), Idle(1)
    const bits = [{ label: 'IDLE', val: 1 }, { label: 'START', val: 0 }];
    for (let i = 0; i < 8; i++) {
      bits.push({ label: `D${i}`, val: (b >> i) & 1 });
    }
    bits.push({ label: 'STOP', val: 1 }, { label: 'IDLE', val: 1 });
    return {
      protocol: 'uart', hex2, bin8, ascii,
      title: `UART 8N1 (115200 bps) — Gửi LSB trước (D0 → D7)`,
      note: 'UART không cần dây Clock! Hai bên tự thống nhất Baudrate, bắt đầu bằng 1 bit START kéo xuống 0V và kết thúc bằng bit STOP lên 3.3V.',
      tracks: [{ name: 'TX', color: '#38bdf8', levels: bits.map(x => x.val) }],
      labels: bits.map(x => x.label)
    };
  }

  if (protocol === 'i2c') {
    // Simplified I2C Write frame: START -> MSB-first 8-bit data -> ACK(0) -> STOP
    const sda = [1, 0];
    const scl = [1, 1];
    const labels = ['IDLE', 'START'];
    for (let i = 7; i >= 0; i--) {
      const bit = (b >> i) & 1;
      sda.push(bit, bit);
      scl.push(0, 1);
      labels.push('', `B${i}=${bit}`);
    }
    sda.push(0, 0, 0, 0, 1);
    scl.push(0, 1, 0, 1, 1);
    labels.push('', 'ACK', '', '', 'STOP');
    return {
      protocol: 'i2c', hex2, bin8, ascii,
      title: `I2C (400 kHz) — 2 dây Open-Drain (SDA + SCL + Pull-up 2.2kΩ–4.7kΩ)`,
      note: 'Điều kiện START: SDA tụt xuống LOW khi SCL đang HIGH. Sau mỗi 8 bit (gửi MSB trước), thiết bị nhận kéo SDA xuống 0 tạo xung ACK xác nhận!',
      tracks: [
        { name: 'SCL', color: '#818cf8', levels: scl },
        { name: 'SDA', color: '#c084fc', levels: sda }
      ],
      labels
    };
  }

  // SPI Mode 0 (CPOL=0, CPHA=0): nCS LOW -> 8 SCLK pulses with MOSI MSB-first -> nCS HIGH
  const cs = [1, 0];
  const sclk = [0, 0];
  const mosi = [0, 0];
  const labels = ['IDLE', 'CS↓'];
  // Setup bit before SCLK rising edge (CPOL=0, CPHA=0)
  for (let i = 7; i >= 0; i--) {
    const bit = (b >> i) & 1;
    cs.push(0, 0);
    sclk.push(0, 1);
    mosi.push(bit, bit);
    labels.push(`B${i}`, '');
  }
  cs.push(1);
  sclk.push(0);
  mosi.push(0);
  labels.push('CS↑');

  return {
    protocol: 'spi', hex2, bin8, ascii,
    title: `SPI Mode 0 (CPOL=0, CPHA=0) — Tốc độ cao Full-Duplex (1–50 MHz)`,
    note: 'Master kéo chân nCS xuống 0V để chọn Chip, sau đó đẩy dữ liệu từng bit (MSB trước) theo cạnh lên của SCLK — nhanh gấp hàng chục lần I2C!',
    tracks: [
      { name: 'nCS', color: '#fbbf24', levels: cs },
      { name: 'SCLK', color: '#38bdf8', levels: sclk },
      { name: 'MOSI', color: '#34d399', levels: mosi }
    ],
    labels
  };
}

// ==================== V7: 10 PHYSICS-GRADED ENGINEERING DESIGN CHALLENGES (WITH STEP-BY-STEP WORKED EXAMPLES) ====================
export const DESIGN_CHALLENGES = [
  {
    id: 'dc-adc-div',
    track: 'Cấp 1',
    title: 'Thử thách #1: Cầu phân áp đo Pin 12V vào ADC STM32 (3.3V)',
    brief: 'Thiết kế cầu phân áp R1 (trên) và R2 (dưới) để hạ 12V xuống vùng an toàn 2.4V–3.1V cho chân ADC 3.3V, đồng thời giữ trở kháng Thevenin R_th ≤ 10 kΩ và dòng rò < 1 mA.',
    workedExample: [
      'Bước 1 — Chọn tỉ số chia áp: cần V_out ≈ 2.8V khi V_in = 12V ⇒ R2 / (R1 + R2) ≈ 2.8 / 12 = 0.233 ⇒ R1 / R2 ≈ 3.3.',
      'Bước 2 — Kiểm tra ràng buộc R_th ≤ 10 kΩ: chọn R2 = 10 kΩ, R1 = 33 kΩ (chuẩn E24) ⇒ V_out = 12 × 10 / (33 + 10) = 2.79V (an toàn dưới 3.3V).',
      'Bước 3 — Kiểm tra R_th = (33 × 10) / (33 + 10) = 7.67 kΩ ≤ 10 kΩ và dòng rò I = 12V / 43 kΩ = 0.28 mA ≤ 1 mA ⇒ ĐẠT 3/3!'
    ],
    fields: [
      { id: 'r1K', label: 'R1 — Điện trở trên (kΩ)', type: 'number', defaultVal: 100, step: 1 },
      { id: 'r2K', label: 'R2 — Điện trở dưới (kΩ)', type: 'number', defaultVal: 33, step: 1 }
    ]
  },
  {
    id: 'dc-led-12v',
    track: 'Cấp 1',
    title: 'Thử thách #2: Chọn Điện trở & Gói SMD cho LED Xanh nguồn 12V',
    brief: 'Cấp nguồn 12V cho LED xanh (V_f = 2.0V) sáng ổn định ở mức 8–18 mA. Chọn đúng giá trị R (Ω) và kích thước gói SMD sao cho công suất thực tế P_R ≤ 50% công suất định mức gói!',
    workedExample: [
      'Bước 1 — Tính áp rơi trên điện trở: V_R = V_in − V_f = 12V − 2.0V = 10.0V.',
      'Bước 2 — Chọn dòng mục tiêu I = 10 mA ⇒ R = 10V / 0.01A = 1000 Ω (1 kΩ, chuẩn E24).',
      'Bước 3 — Tính công suất tỏa nhiệt: P_R = V_R × I = 10V × 10 mA = 100 mW. Để đạt Derating ≤ 50%, cần gói ≥ 200 mW ⇒ chọn gói 1206 (250 mW)!'
    ],
    fields: [
      { id: 'rOhm', label: 'Điện trở hạn dòng R (Ω)', type: 'number', defaultVal: 330, step: 10 },
      { id: 'pkg', label: 'Kích thước gói SMD', type: 'select', defaultVal: '0603', options: [
        { val: '0402', label: '0402 (62.5 mW max)' },
        { val: '0603', label: '0603 (100 mW max)' },
        { val: '0805', label: '0805 (125 mW max)' },
        { val: '1206', label: '1206 (250 mW max)' },
        { val: '2512', label: '2512 (1000 mW max)' }
      ]}
    ]
  },
  {
    id: 'dc-power-12to33',
    track: 'Cấp 3',
    title: 'Thử thách #3: Chọn kiến trúc nguồn 12V → 3.3V cấp ESP32 (0.35A)',
    brief: 'Bo IoT nhận Adapter 12V nuôi ESP32 dòng đỉnh 0.35A (T_A = 30°C). Chọn LDO hay Buck Converter, và chọn dòng bão hòa cuộn cảm I_sat (nếu dùng Buck) sao cho T_J < 95°C và không bão hòa lõi!',
    workedExample: [
      'Bước 1 — Thử LDO: P_loss = (12 − 3.3) × 0.35A = 3.05 W ⇒ T_J = 30 + 3.05 × 90 = 304°C (CHÁY NGAY!). Loại LDO.',
      'Bước 2 — Chọn Buck (η = 90%): P_out = 3.3 × 0.35 = 1.155 W ⇒ P_loss ≈ 0.13 W ⇒ T_J ≈ 38°C cực mát!',
      'Bước 3 — Chọn I_sat cuộn cảm: I_peak ≈ 0.35A + ripple ≈ 0.5A ⇒ cần biên ≥ 1.3× (≥ 0.65A), chọn chuẩn công nghiệp I_sat = 1.0 A.'
    ],
    fields: [
      { id: 'topo', label: 'Kiến trúc bộ nguồn', type: 'select', defaultVal: 'ldo', options: [
        { val: 'ldo', label: 'LDO AMS1117 SOT-223 (θ_JA = 90°C/W)' },
        { val: 'buck', label: 'Buck Converter 500kHz (Hiệu suất 90%)' }
      ]},
      { id: 'iSatA', label: 'Dòng bão hòa cuộn cảm I_sat (A)', type: 'number', defaultVal: 0.4, step: 0.1 }
    ]
  },
  {
    id: 'dc-mlcc-5v',
    track: 'Cấp 2',
    title: 'Thử thách #4: Chọn Tụ gốm 10µF cho đường nguồn +5V chống DC Bias',
    brief: 'Chọn đúng loại điện môi và mức điện áp định mức V_rated của tụ MLCC 10µF gắn trên nhánh nguồn +5V sao cho không bị sụt mất 70% dung lượng thực do DC Bias.',
    workedExample: [
      'Bước 1 — Loại điện môi Y5V/Z5U vì mất tới 80% dung lượng khi có áp DC và trôi nhiệt mạnh. Chọn X5R hoặc X7R.',
      'Bước 2 — Quy tắc vàng DC Bias: V_rated ≥ 2× V_mạch = 2 × 5V = 10V (tối ưu nhất là 16V hoặc 25V để giữ > 75% dung lượng thực).'
    ],
    fields: [
      { id: 'dielectric', label: 'Chất điện môi (Dielectric)', type: 'select', defaultVal: 'Y5V', options: [
        { val: 'Y5V', label: 'Y5V (Rẻ tiền, mất tới 80% C khi có DC)' },
        { val: 'X5R', label: 'X5R (Ổn định −55..+85°C)' },
        { val: 'X7R', label: 'X7R (Chuẩn công nghiệp −55..+125°C)' }
      ]},
      { id: 'vRated', label: 'Điện áp định mức V_rated (V)', type: 'select', defaultVal: '6.3', options: [
        { val: '6.3', label: '6.3 V' },
        { val: '10', label: '10 V' },
        { val: '16', label: '16 V' },
        { val: '25', label: '25 V' }
      ]}
    ]
  },
  {
    id: 'dc-creepy-220v',
    track: 'Cấp 3–4',
    title: 'Thử thách #5: An toàn Cách ly Bo Relay đóng cắt 220V AC',
    brief: 'Thiết kế bo điều khiển ổ cắm 220V AC bằng STM32 + Relay 5V. Chọn khoảng cách Creepage giữa vùng 220V AC và vùng 5V/3.3V, rãnh cắt cách ly (Air Slot) và linh kiện bảo vệ MOSFET lái cuộn dây Relay.',
    workedExample: [
      'Bước 1 — Điện lưới 220V AC có áp đỉnh 311V Peak ⇒ chuẩn IEC/IPC yêu cầu Creepage tối thiểu ≥ 3.0 mm (khuyên 4–6 mm).',
      'Bước 2 — Khoét rãnh hở Air Slot (≥ 1.5 mm) ngăn phóng hồ quang bề mặt qua lớp bụi ẩm FR-4.',
      'Bước 3 — Luôn gắn Diode Flyback (1N4148/1N5819) ngược chiều cuộn dây Relay để xả xung cảm ứng khi MOSFET ngắt.'
    ],
    fields: [
      { id: 'creepMm', label: 'Khoảng cách Creepage 220V ↔ 3.3V (mm)', type: 'number', defaultVal: 1.0, step: 0.5 },
      { id: 'airSlot', label: 'Khoét rãnh cắt cách ly (PCB Air Slot)', type: 'select', defaultVal: 'no', options: [
        { val: 'no', label: 'Không khoét rãnh' },
        { val: 'yes', label: 'Có khoét rãnh ≥ 1.5 mm giữa chân 220V và chân cuộn dây' }
      ]},
      { id: 'flyback', label: 'Bảo vệ cuộn dây Relay 5V', type: 'select', defaultVal: 'none', options: [
        { val: 'none', label: 'Không cần Diode' },
        { val: 'diode', label: 'Gắn Diode Flyback (1N4148 / 1N5819) song song ngược' }
      ]}
    ]
  },
  {
    id: 'dc-rc-filter',
    track: 'Cấp 3 (Analog)',
    title: 'Thử thách #6: Mạch lọc Thông thấp RC Anti-Aliasing cho ADC',
    brief: 'Cảm biến xuất tín hiệu 0–200 Hz nhưng bị dính nhiễu chuyển mạch nguồn xung ở 50 kHz. Thiết kế cặp R (Ω) và C (nF) sao cho tần số cắt f_c nằm trong 800–2000 Hz, trở kháng R ≤ 5 kΩ (không sụt áp ADC) và suy hao nhiễu 50 kHz đạt ≤ −28 dB!',
    workedExample: [
      'Bước 1 — Để không ảnh hưởng tín hiệu 200 Hz, chọn f_c ≈ 1.5 kHz (> 7× f_sig) và R = 1000 Ω (≤ 5 kΩ cho ADC).',
      'Bước 2 — Tính tụ C = 1 / (2π · R · f_c) = 1 / (2π · 1000 · 1592) ≈ 100 nF (mã 104 siêu phổ thông!).',
      'Bước 3 — Kiểm chứng tại 50 kHz: tỉ số f/f_c = 50000 / 1592 ≈ 31.4 ⇒ suy hao = −20·log10(31.4) ≈ −29.9 dB ≤ −28 dB!'
    ],
    fields: [
      { id: 'rOhm', label: 'Điện trở lọc R (Ω)', type: 'number', defaultVal: 22000, step: 100 },
      { id: 'cNf', label: 'Tụ lọc C (nF)', type: 'number', defaultVal: 10, step: 10 }
    ]
  },
  {
    id: 'dc-rs485-tvs',
    track: 'Cấp 3 (Công nghiệp)',
    title: 'Thử thách #7: Bảo vệ Cổng RS-485 Công nghiệp (TVS & Termination)',
    brief: 'Thiết kế cổng RS-485 kéo cáp dài 300 m trong nhà xưởng (dải điện áp Common-Mode chuẩn RS-485 là −7V đến +12V). Chọn đúng điện trở đầu cuối bus, mức V_RWM của TVS hai chiều (như SM712/PESD12V) và linh kiện hạn dòng sét lan truyền.',
    workedExample: [
      'Bước 1 — Cáp xoắn đôi RS-485 có trở kháng đặc tính 120 Ω ⇒ gắn trở đầu cuối 120 Ω ở 2 đầu mút bus.',
      'Bước 2 — Do dải Common-Mode là −7V..+12V, chọn TVS bất đối xứng SM712 (−7V/+12V): không kẹp tín hiệu nhưng phản ứng < 1 ns khi có ESD.',
      'Bước 3 — Mắc nối tiếp PPTC / trở chống xung 10Ω trước IC để hạn dòng sét lan truyền khi TVS dẫn xả.'
    ],
    fields: [
      { id: 'rTerm', label: 'Điện trở đầu cuối bus A–B', type: 'select', defaultVal: 'none', options: [
        { val: 'none', label: 'Không gắn (để hở 2 đầu cáp)' },
        { val: '120', label: '120 Ω (Khớp đúng trở kháng đặc tính cáp xoắn đôi)' },
        { val: '10k', label: '10 kΩ (Pull-up nhẹ)' },
        { val: '0', label: '0 Ω (Nối tắt A–B)' }
      ]},
      { id: 'tvsVrwm', label: 'Ngưỡng làm việc TVS (V_RWM)', type: 'select', defaultVal: '5', options: [
        { val: '5', label: '5 V (Quá thấp — kẹp mất tín hiệu RS-485 ở +12V!)' },
        { val: '12', label: '12 V bất đối xứng (−7V/+12V, chuẩn SM712)' },
        { val: '60', label: '60 V (Quá cao — IC RS-485 chết trước khi TVS dẫn!)' }
      ]},
      { id: 'seriesProt', label: 'Bảo vệ quá dòng / Surge nối tiếp A–B', type: 'select', defaultVal: 'none', options: [
        { val: 'none', label: 'Không cần' },
        { val: 'ptc', label: 'Cầu chì tự phục hồi PPTC hoặc trở chống xung 10Ω nối tiếp' }
      ]}
    ]
  },
  {
    id: 'dc-worst-case',
    track: 'Cấp 4 (Senior)',
    title: 'Thử thách #8: Phân tích Worst-Case Cầu hồi tiếp Nguồn Buck 3.3V',
    brief: 'IC Buck có V_ref = 0.80V (±1%). Chọn điện trở hồi tiếp R_top (kΩ), R_bot (kΩ) và cấp dung sai trở sao cho NGAY CẢ TRONG TRƯỜNG HỢP XẤU NHẤT (Worst-Case Min/Max), điện áp ra luôn nằm gọn trong dải 3.15V–3.45V an toàn cho STM32/ESP32!',
    workedExample: [
      'Bước 1 — Từ V_out = V_ref × (1 + R_top / R_bot) = 3.30V ⇒ R_top / R_bot = (3.30 / 0.80) − 1 = 3.125.',
      'Bước 2 — Chọn R_bot = 10 kΩ ⇒ R_top ≈ 31.25 kΩ → chọn trị số E96 gần nhất là 31.6 kΩ (V_nom = 3.328V).',
      'Bước 3 — Kiểm tra Worst-Case: với trở ±5%, V_max vọt lên 3.63V (CHÁY MCU!). Đổi sang trở ±1% ⇒ dải [3.245V .. 3.413V] an toàn tuyệt đối!'
    ],
    fields: [
      { id: 'rTopK', label: 'R_top — Trở trên hồi tiếp (kΩ)', type: 'number', defaultVal: 33, step: 0.1 },
      { id: 'rBotK', label: 'R_bot — Trở dưới hồi tiếp (kΩ)', type: 'number', defaultVal: 10, step: 0.1 },
      { id: 'rTolPct', label: 'Dung sai điện trở chọn mua', type: 'select', defaultVal: '5', options: [
        { val: '10', label: '±10% (Trở phổ thông giá rẻ)' },
        { val: '5', label: '±5% (Chuẩn E24 thường)' },
        { val: '1', label: '±1% (Chuẩn E96 kỹ sư — khuyến nghị cho hồi tiếp)' },
        { val: '0.5', label: '±0.5% (Độ chính xác cao)' }
      ]}
    ]
  },
  {
    id: 'dc-rf-emc',
    track: 'Cấp 4 (RF / EMC)',
    title: 'Thử thách #9: Thiết kế Anten Wi-Fi 2.4 GHz & Ferrite Bead Chống bão hòa',
    brief: 'Bo ESP32-C3 dùng anten PCB 2.4 GHz và có nhánh lọc nguồn 3.3V dòng đỉnh 400 mA qua Ferrite Bead. Chọn đúng vùng Keepout Anten, cấu trúc mạch phối hợp trở kháng và dòng định mức Ferrite Bead để không tụt sóng RF và không bão hòa lõi từ!',
    workedExample: [
      'Bước 1 — Anten PCB 2.4 GHz BẮT BUỘC đặt sát mép bo và xóa sạch đồng trên MỌI lớp (Keepout) dưới bụng anten.',
      'Bước 2 — Đường RF đi dạng Coplanar Waveguide 50 Ω ngắn nhất và chừa sẵn 3 pad Pi-Matching (C–L–C) để cân chỉnh VNA nếu cần.',
      'Bước 3 — Ferrite Bead mất 50–80% trở kháng lọc khi dòng DC tiến sát ngưỡng định mức ⇒ với tải đỉnh 400 mA cần chọn Ferrite Bead ≥ 1000 mA (≥ 2× I_peak)!'
    ],
    fields: [
      { id: 'keepout', label: 'Phủ đồng GND dưới vùng Anten PCB', type: 'select', defaultVal: 'pour', options: [
        { val: 'pour', label: 'Phủ kín mặt phẳng GND dưới anten cho đỡ nhiễu' },
        { val: 'clear', label: 'Đặt anten sát mép bo + XÓA TRẮNG đồng mọi lớp (Antenna Keepout)' }
      ]},
      { id: 'rfMatch', label: 'Đường dẫn sóng RF từ chip ra Anten', type: 'select', defaultVal: 'thin', options: [
        { val: 'thin', label: 'Đi dây 6 mil ngoằn ngoèo, không cần Pi-Matching' },
        { val: 'cpwg50', label: 'Đường 50 Ω CPWG ngắn + chừa sẵn 3 pad Pi-Matching (0402)' }
      ]},
      { id: 'fbRatingMa', label: 'Dòng định mức Ferrite Bead lọc nhánh 400 mA', type: 'number', defaultVal: 300, step: 100 }
    ]
  },
  {
    id: 'dc-sys-spec',
    track: 'Cấp 4 (Kiến trúc Senior)',
    title: 'Thử thách #10: Tổng hợp Kiến trúc Hệ thống từ Spec Khách hàng (IoT Node)',
    brief: 'Spec khách hàng: "Bộ đo nhiệt độ công nghiệp chạy Pin Li-ion 1S (3.0–4.2V) được ≥ 6 tháng nhờ Deep Sleep, có cổng sạc USB-C vừa cắm vừa chạy, giao tiếp RS-485 nhà xưởng, sản xuất 5.000 bo". Chọn đúng 3 quyết định kiến trúc cốt lõi!',
    workedExample: [
      'Bước 1 — Pin 1S chạy 6 tháng bắt buộc dùng ổn áp dòng tĩnh siêu nhỏ (Low-Iq LDO ~1–2 µA Dropout < 0.25V hoặc Buck-Boost Nano-Iq); AMS1117 ngốn 5 mA sẽ hút cạn pin trong 2 tuần!',
      'Bước 2 — Để vừa cắm USB-C vừa chạy ổn định mà không làm phồng pin, cần mạch Power Path (P-MOSFET + Schottky) kết hợp 2 trở CC 5.1kΩ.',
      'Bước 3 — Sản xuất 5.000 bo bắt buộc chọn 100% IC trạng thái Active có nguồn thay thế (Second-Source) thay vì chip NRND/EOL giá rẻ.'
    ],
    fields: [
      { id: 'regArch', label: 'Kiến trúc ổn áp 3.3V từ Pin Li-ion 1S', type: 'select', defaultVal: 'ams1117', options: [
        { val: 'ams1117', label: 'AMS1117-3.3 (Iq = 5 mA, Dropout 1.2V)' },
        { val: 'lowiq', label: 'LDO Low-Iq (~1–2 µA, Dropout < 0.2V) hoặc Buck-Boost Nano-Iq' }
      ]},
      { id: 'usbPath', label: 'Thiết kế cổng USB-C + Sạc Pin Li-ion', type: 'select', defaultVal: 'direct', options: [
        { val: 'direct', label: 'Nối thẳng TP4056 vào tải, bỏ qua trở CC1/CC2' },
        { val: 'pp', label: '2 trở CC 5.1kΩ + BMS DW01A + P-MOSFET Power Path' }
      ]},
      { id: 'bomStatus', label: 'Chiến lược chọn mã linh kiện BOM (5.000 bo)', type: 'select', defaultVal: 'nrnd', options: [
        { val: 'nrnd', label: 'Chọn chip tồn kho NRND giá rẻ nhất' },
        { val: 'active2', label: '100% linh kiện Active + có mã Second-Source tương thích chân' }
      ]}
    ]
  }
];

// ==================== V6: INTERACTIVE RC FILTER & BODE PLOT SIMULATOR ====================
export function simulateRcFilterBode({ rOhm = 1000, cNf = 100, mode = 'lowpass', fTestHz = 1000 }) {
  const r = Math.max(10, Number(rOhm) || 1000);
  const c = Math.max(0.1, Number(cNf) || 100) * 1e-9;
  const fT = Math.max(1, Number(fTestHz) || 1000);
  const fc = 1 / (2 * Math.PI * r * c);

  const evalAt = (freq) => {
    const ratio = freq / fc;
    let mag, phaseDeg;
    if (mode === 'highpass') {
      mag = ratio / Math.sqrt(1 + ratio * ratio);
      phaseDeg = (Math.atan(1 / Math.max(1e-9, ratio)) * 180) / Math.PI;
    } else {
      mag = 1 / Math.sqrt(1 + ratio * ratio);
      phaseDeg = -(Math.atan(ratio) * 180) / Math.PI;
    }
    const db = 20 * Math.log10(Math.max(1e-6, mag));
    return { freq, mag, db, phaseDeg };
  };

  const atTest = evalAt(fT);
  const fMin = 10;
  const fMax = 1e6;
  const points = [];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / N);
    points.push(evalAt(f));
  }

  let verdict = '';
  let status = 'ok';
  if (mode === 'lowpass') {
    if (atTest.db > -1) {
      verdict = `Tín hiệu ${fT >= 1000 ? (fT / 1000).toFixed(1) + ' kHz' : fT + ' Hz'} nằm gọn trong dải thông (suy hao ${atTest.db.toFixed(1)} dB, giữ ${(atTest.mag * 100).toFixed(0)}% biên độ). Tần số cắt −3 dB là ${fc >= 1000 ? (fc / 1000).toFixed(2) + ' kHz' : fc.toFixed(1) + ' Hz'}.`;
    } else if (atTest.db <= -20) {
      verdict = `Mạch đang LỌC MẠNH tần số thử (${atTest.db.toFixed(1)} dB — chỉ còn ${(atTest.mag * 100).toFixed(1)}% biên độ). Rất tốt để triệt nhiễu chuyển mạch/PWM! Độ dốc bậc 1 là −20 dB/decade.`;
    } else {
      verdict = `Tín hiệu thử nằm trong vùng chuyển tiếp gần f_c (suy hao ${atTest.db.toFixed(1)} dB, lệch pha ${atTest.phaseDeg.toFixed(0)}°). Nếu là tín hiệu hữu ích cần giữ nguyên, hãy nâng f_c lên ≥ 5× f_tín_hiệu.`;
      status = 'warn';
    }
  } else {
    if (atTest.db > -1) {
      verdict = `Mạch thông cao (High-Pass) đang CHẶN DC (0 Hz) và cho tín hiệu ${fT >= 1000 ? (fT / 1000).toFixed(1) + ' kHz' : fT + ' Hz'} đi qua gần như nguyên vẹn (${atTest.db.toFixed(1)} dB).`;
    } else {
      verdict = `Mạch thông cao đang suy giảm mạnh thành phần tần thấp (${atTest.db.toFixed(1)} dB tại ${fT} Hz, f_c = ${fc >= 1000 ? (fc / 1000).toFixed(2) + ' kHz' : fc.toFixed(1) + ' Hz'}).`;
      status = atTest.db < -10 ? 'ok' : 'warn';
    }
  }

  return { mode, rOhm: r, cNf: c * 1e9, fc, fTestHz: fT, atTest, points, fMin, fMax, status, verdict };
}

// ==================== V6: WORST-CASE FEEDBACK TOLERANCE ANALYZER ====================
export function computeWorstCaseFeedback({ vRef = 0.8, vRefTolPct = 1.0, rTopK = 31.6, rBotK = 10.0, rTolPct = 1.0, targetV = 3.3 }) {
  const vr = Math.max(0.1, Number(vRef) || 0.8);
  const tRef = Math.max(0, Number(vRefTolPct) || 0) / 100;
  const rt = Math.max(0.1, Number(rTopK) || 31.6);
  const rb = Math.max(0.1, Number(rBotK) || 10.0);
  const tR = Math.max(0, Math.min(50, Number(rTolPct) || 0)) / 100;
  const tgt = Math.max(0.5, Number(targetV) || 3.3);

  const vNom = vr * (1 + rt / rb);
  const vMax = vr * (1 + tRef) * (1 + (rt * (1 + tR)) / (rb * (1 - tR)));
  const vMin = vr * (1 - tRef) * (1 + (rt * (1 - tR)) / (rb * (1 + tR)));
  const maxErrPct = Math.max(Math.abs(vMax - tgt), Math.abs(vMin - tgt)) / tgt * 100;
  const safe5Pct = vMin >= tgt * 0.95 && vMax <= tgt * 1.05;

  return { vNom, vMin, vMax, maxErrPct, safe5Pct, minLimit: tgt * 0.95, maxLimit: tgt * 1.05 };
}

export function evaluateDesignChallenge(id, raw) {
  const inp = raw || {};
  if (id === 'dc-adc-div') {
    const r1 = Number(inp.r1K);
    const r2 = Number(inp.r2K);
    if (!Number.isFinite(r1) || r1 <= 0 || !Number.isFinite(r2) || r2 <= 0) {
      return {
        pass: false,
        checks: [{ ok: false, label: 'Giá trị điện trở R1 và R2 phải là số dương (> 0 kΩ)!' }],
        summary: 'Đầu vào không hợp lệ: hãy nhập giá trị R1, R2 > 0 kΩ.'
      };
    }
    const vOut = 12 * (r2 / (r1 + r2));
    const rTh = (r1 * r2) / (r1 + r2);
    const iMa = 12 / (r1 + r2);
    const checks = [
      { ok: vOut >= 2.4 && vOut <= 3.1, label: `Áp ra ADC = ${vOut.toFixed(2)}V (cần 2.4–3.1V, tránh vượt 3.3V)` },
      { ok: rTh <= 10.0, label: `Trở kháng Thevenin R_th = ${rTh.toFixed(1)} kΩ (cần ≤ 10 kΩ cho ADC)` },
      { ok: iMa <= 1.0, label: `Dòng rò qua cầu = ${iMa.toFixed(2)} mA (cần ≤ 1.0 mA tiết kiệm pin)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `XUẤT SẮC! R1=${r1}kΩ, R2=${r2}kΩ cho V_out=${vOut.toFixed(2)}V, R_th=${rTh.toFixed(1)}kΩ — chuẩn xác cho chân ADC STM32!`
        : 'Chưa đạt hết 3 ràng buộc vật lý! Gợi ý mẫu chuẩn: R1 = 33 kΩ và R2 = 10 kΩ (V_out = 2.79V, R_th = 7.67 kΩ).'
    };
  }

  if (id === 'dc-led-12v') {
    const r = Math.max(1, Number(inp.rOhm) || 1);
    const pkgMaxMw = { '0402': 62.5, '0603': 100, '0805': 125, '1206': 250, '2512': 1000 }[inp.pkg] || 100;
    const iMa = ((12 - 2.0) / r) * 1000;
    const pMw = (12 - 2.0) * iMa;
    const safeLimit = pkgMaxMw * 0.5;
    const checks = [
      { ok: iMa >= 8 && iMa <= 18, label: `Dòng LED = ${iMa.toFixed(1)} mA (cần 8–18 mA sáng bền)` },
      { ok: pMw <= safeLimit, label: `Công suất P_R = ${pMw.toFixed(0)} mW ≤ 50% gói ${inp.pkg} (${safeLimit.toFixed(0)} mW)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `CHUẨN KỸ SƯ! Với R=${r}Ω gói ${inp.pkg}, dòng đạt ${iMa.toFixed(1)} mA và P_R=${pMw.toFixed(0)} mW dư biên nhiệt > 50%!`
        : 'Chưa đạt! Ở nguồn 12V, điện trở rơi tới 10V → tại 10mA đã tỏa 100mW nên gói 0603 (100mW) sẽ cháy nóng! Hãy chọn R ≈ 680Ω–1000Ω và gói ≥ 1206 (250mW).'
    };
  }

  if (id === 'dc-power-12to33') {
    const isBuck = inp.topo === 'buck';
    const iSat = Number(inp.iSatA) || 0;
    const tJ = isBuck ? (30 + (3.3 * 0.35 * (1 / 0.9 - 1)) * 60) : (30 + (12 - 3.3) * 0.35 * 90);
    const checks = [
      { ok: isBuck, label: isBuck ? 'Chọn Buck Converter (hiệu suất ~90%)' : `LDO hạ 12V→3.3V @ 0.35A đốt 3.05W → T_J = ${tJ.toFixed(0)}°C (CHÁY!)` },
      { ok: tJ < 95, label: `Nhiệt độ bán dẫn T_J = ${tJ.toFixed(1)}°C (cần < 95°C)` },
      { ok: isBuck && iSat >= 0.65, label: `Dòng bão hòa cuộn cảm I_sat = ${iSat.toFixed(2)}A (cần ≥ 0.65A = 1.3× I_peak)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `HOÀN HẢO! Buck chạy mát ở T_J ≈ ${tJ.toFixed(1)}°C và cuộn cảm I_sat=${iSat.toFixed(1)}A dư biên chống bão hòa.`
        : 'Kiểm tra lại! Hạ áp sâu 12V→3.3V dòng 0.35A BẮT BUỘC dùng Buck và chọn cuộn cảm I_sat ≥ 0.8A–1.0A.'
    };
  }

  if (id === 'dc-mlcc-5v') {
    const vR = Number(inp.vRated) || 6.3;
    const goodDiel = inp.dielectric === 'X5R' || inp.dielectric === 'X7R';
    const checks = [
      { ok: goodDiel, label: `Điện môi ${inp.dielectric} (${goodDiel ? 'Chuẩn X5R/X7R ổn định' : 'Y5V mất 80% dung lượng!'})` },
      { ok: vR >= 10, label: `V_rated = ${vR}V (cần ≥ 2× 5V = 10V, đẹp nhất 16V–25V)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `CHÍNH XÁC! Tụ 10µF ${inp.dielectric} ${vR}V giữ dung lượng thực rất tốt trên đường +5V.`
        : 'Chưa đạt chống DC Bias! Hãy chọn điện môi X5R/X7R và điện áp định mức ≥ 10V (khuyên dùng 16V/25V).'
    };
  }

  if (id === 'dc-creepy-220v') {
    const creep = Number(inp.creepMm) || 0;
    const checks = [
      { ok: creep >= 3.0, label: `Khoảng cách Creepage = ${creep.toFixed(1)} mm (cần ≥ 3.0 mm cho 220V AC, lý tưởng 4–6 mm)` },
      { ok: inp.airSlot === 'yes', label: 'Khoét rãnh cách ly không khí (PCB Air Slot) chống phóng hồ quang bề mặt' },
      { ok: inp.flyback === 'diode', label: 'Gắn Diode Flyback bảo vệ MOSFET lái cuộn dây Relay 5V' }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? 'ĐẠT CHUẨN AN TOÀN ĐIỆN LƯỚI! Bo mạch đủ cách ly 220V AC và bảo vệ xung ngược cho cuộn dây Relay.'
        : 'Nguy hiểm điện giật/hỏng mạch! Với 220V AC cần Creepage ≥ 3.0–5.0 mm, khoét rãnh Air Slot và luôn có Diode Flyback cho Relay.'
    };
  }

  if (id === 'dc-rc-filter') {
    const rOhm = Math.max(10, Number(inp.rOhm) || 1000);
    const cNf = Math.max(0.1, Number(inp.cNf) || 10);
    const sim = simulateRcFilterBode({ rOhm, cNf, mode: 'lowpass', fTestHz: 50000 });
    const checks = [
      { ok: sim.fc >= 800 && sim.fc <= 2000, label: `Tần số cắt f_c = ${sim.fc.toFixed(0)} Hz (cần 800–2000 Hz để không làm méo tín hiệu 200 Hz)` },
      { ok: rOhm <= 5000, label: `Trở kháng nguồn R = ${rOhm.toFixed(0)} Ω (cần ≤ 5000 Ω để tụ S&H ADC nạp kịp)` },
      { ok: sim.atTest.db <= -28, label: `Suy hao nhiễu 50 kHz = ${sim.atTest.db.toFixed(1)} dB (cần ≤ −28 dB)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `TUYỆT ĐỈNH ANALOG! R=${rOhm}Ω, C=${cNf}nF cho f_c=${sim.fc.toFixed(0)} Hz và cắt nhiễu 50 kHz tới ${sim.atTest.db.toFixed(1)} dB!`
        : 'Chưa đạt tối ưu! Gợi ý mẫu chuẩn: R = 1000 Ω (1 kΩ) và C = 100 nF → f_c = 1592 Hz, suy hao 50 kHz đạt −30 dB!'
    };
  }

  if (id === 'dc-rs485-tvs') {
    const checks = [
      { ok: inp.rTerm === '120', label: `Điện trở đầu cuối A–B = ${inp.rTerm === '120' ? '120 Ω (khớp trở kháng cáp xoắn đôi)' : 'Sai — gây phản xạ sóng trên cáp 300 m!'}` },
      { ok: inp.tvsVrwm === '12', label: inp.tvsVrwm === '12' ? 'TVS bất đối xứng −7V/+12V (SM712) — vừa khớp dải RS-485 vừa kẹp ESD nhanh' : 'Sai ngưỡng TVS (5V sẽ kẹp tín hiệu; 60V không kịp cứu chip RS-485!)' },
      { ok: inp.seriesProt === 'ptc', label: 'Có phần tử hạn dòng nối tiếp (PPTC / trở chống xung 10Ω) bảo vệ TVS khi sét lan truyền' }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? 'ĐẠT CHUẨN CÔNG NGHIỆP! Mạch RS-485 truyền ổn định 300 m, chống phản xạ và vượt qua bài test ESD/Surge nhà xưởng!'
        : 'Cổng RS-485 chưa an toàn! Hãy chọn trở đầu cuối 120 Ω, TVS chuẩn RS-485 (−7V/+12V như SM712) và PPTC/trở chống xung nối tiếp.'
    };
  }

  if (id === 'dc-worst-case') {
    const rTop = Number(inp.rTopK);
    const rBot = Number(inp.rBotK);
    const rTol = Number(inp.rTolPct);
    if (!Number.isFinite(rTop) || rTop <= 0 || !Number.isFinite(rBot) || rBot <= 0 || !Number.isFinite(rTol) || rTol <= 0) {
      return {
        pass: false,
        checks: [{ ok: false, label: 'R_top, R_bot (> 0 kΩ) và dung sai điện trở (> 0%) phải hợp lệ!' }],
        summary: 'Đầu vào không hợp lệ: hãy nhập giá trị dương cho R_top, R_bot và dung sai.'
      };
    }
    const wc = computeWorstCaseFeedback({
      vRef: 0.8,
      vRefTolPct: 1.0,
      rTopK: rTop,
      rBotK: rBot,
      rTolPct: rTol,
      targetV: 3.3
    });
    const checks = [
      { ok: wc.vNom >= 3.22 && wc.vNom <= 3.38, label: `Áp danh định V_nom = ${wc.vNom.toFixed(3)} V (cần sát 3.30V: 3.22–3.38V)` },
      { ok: wc.vMin >= 3.15 && wc.vMax <= 3.45, label: `Dải Worst-Case: [${wc.vMin.toFixed(3)}V .. ${wc.vMax.toFixed(3)}V] (phải nằm gọn trong 3.15V–3.45V)` },
      { ok: Number(inp.rTolPct) <= 1, label: `Dung sai điện trở = ±${inp.rTolPct}% (cầu hồi tiếp nguồn xung bắt buộc ≤ ±1%)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `CHUẨN SENIOR! Ngay cả ở 2 biên xấu nhất, nguồn Buck luôn nằm trong [${wc.vMin.toFixed(2)}V .. ${wc.vMax.toFixed(2)}V] (lệch tối đa ${wc.maxErrPct.toFixed(1)}%).`
        : `Trượt biên Worst-Case [${wc.vMin.toFixed(2)}V .. ${wc.vMax.toFixed(2)}V]! Với trở ±5%, sai số cộng dồn dễ đẩy áp vượt 3.5V! Gợi ý: R_top = 31.6 kΩ, R_bot = 10 kΩ, trở ±1%.`
    };
  }

  if (id === 'dc-rf-emc') {
    const fbMa = Number(inp.fbRatingMa) || 0;
    const checks = [
      { ok: inp.keepout === 'clear', label: inp.keepout === 'clear' ? 'Xóa đồng mọi lớp dưới Anten (Antenna Keepout sát mép bo)' : 'Phủ đồng GND dưới anten sẽ làm chập từ trường bức xạ — tụt sóng Wi-Fi còn < 2 m!' },
      { ok: inp.rfMatch === 'cpwg50', label: inp.rfMatch === 'cpwg50' ? 'Đường dẫn RF 50 Ω CPWG + 3 pad Pi-Matching (C–L–C)' : 'Đi dây 6 mil ngoằn ngoèo gây phản xạ sóng đứng (VSWR cao) ở 2.4 GHz!' },
      { ok: fbMa >= 800, label: `Dòng định mức Ferrite Bead = ${fbMa} mA (cần ≥ 800–1000 mA = ≥ 2× tải 400 mA chống bão hòa lõi DC)` }
    ];
    const pass = checks.every(c => c.ok);
    return {
      pass, checks,
      summary: pass
        ? `XUẤT SẮC RF & EMC! Anten 2.4 GHz đạt tầm phát tối đa và Ferrite Bead ${fbMa} mA giữ nguyên trở kháng lọc không bị bão hòa DC.`
        : 'Chưa đạt chuẩn RF/EMC! Hãy xóa sạch đồng dưới Anten (Keepout), đi 50 Ω CPWG + Pi-Matching và chọn Ferrite Bead ≥ 1000 mA.'
    };
  }

  // dc-sys-spec (#10 Blank-Sheet System Architecture)
  const checks = [
    { ok: inp.regArch === 'lowiq', label: inp.regArch === 'lowiq' ? 'Ổn áp Low-Iq (~1–2 µA) / Buck-Boost Nano-Iq: giúp Pin Li-ion 1S chạy bền ≥ 6 tháng!' : 'AMS1117 ngốn Iq = 5 mA & Dropout 1.2V (cần V_in ≥ 4.5V, thậm chí pin Li-ion 1S đầy 4.2V vẫn thiếu biên!) → cạn sạch pin trong 2 tuần và sập nguồn MCU!' },
    { ok: inp.usbPath === 'pp', label: inp.usbPath === 'pp' ? 'USB-C CC 5.1kΩ + BMS DW01A + P-MOSFET Power Path (vừa cắm USB vừa chạy an toàn)' : 'Thiếu CC 5.1kΩ sẽ mất nguồn cáp C-to-C, thiếu Power Path làm phồng pin khi vừa sạc vừa chạy!' },
    { ok: inp.bomStatus === 'active2', label: inp.bomStatus === 'active2' ? '100% linh kiện Active + có mã Second-Source sẵn sàng sản xuất 5.000 bo' : 'Linh kiện NRND sẽ đứt hàng giữa chừng khiến dây chuyền PCBA phải dừng vẽ lại bo!' }
  ];
  const pass = checks.every(c => c.ok);
  return {
    pass, checks,
    summary: pass
      ? 'CHUẨN KIẾN TRÚC SƯ PHẦN CỨNG (SENIOR)! Bạn đã giải trọn bài toán từ Spec khách hàng → Cây nguồn → Power Path → Chuỗi cung ứng BOM!'
      : 'Kiến trúc hệ thống còn điểm gãy nghiêm trọng — hãy bấm "Xem lời giải từng bước" để xem phân tích chuẩn Senior!'
  };
}


