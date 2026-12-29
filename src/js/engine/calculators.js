// Pure Electronics & PCB Engineering Calculators (Unit-Testable, Zero DOM)

export const E24_SERIES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1, 10.0
];

export const STD_CAP_PF = [
  1, 1.5, 2.2, 3.3, 4.7, 5.6, 6.8, 8.2, 10, 12, 15, 18, 20, 22, 27, 33, 39, 47, 56, 68, 82, 100
];

export function nearestE24Resistor(ohms, mode = 'ceil') {
  if (!isFinite(ohms) || ohms <= 0) return 0;
  const exp = Math.floor(Math.log10(ohms));
  const scale = Math.pow(10, exp);
  const norm = ohms / scale;
  if (mode === 'nearest') {
    let best = E24_SERIES[0];
    let bestDiff = Math.abs(norm - best);
    for (const v of E24_SERIES) {
      const diff = Math.abs(norm - v);
      if (diff < bestDiff) { bestDiff = diff; best = v; }
    }
    return Math.round(best * scale * 100) / 100;
  }
  let best = E24_SERIES[E24_SERIES.length - 1];
  for (const v of E24_SERIES) {
    if (v >= norm - 1e-9) { best = v; break; }
  }
  return Math.round(best * scale * 100) / 100;
}

export function formatOhm(ohms) {
  if (!isFinite(ohms) || ohms <= 0) return '0 Ω';
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(2).replace(/\.00$/, '')} kΩ`;
  return `${ohms < 10 ? ohms.toFixed(1) : Math.round(ohms)} Ω`;
}

export function nearestStdCapPf(pf) {
  if (!isFinite(pf) || pf <= 0) return 0;
  let best = STD_CAP_PF[0];
  let minDiff = Math.abs(pf - best);
  for (const v of STD_CAP_PF) {
    const d = Math.abs(pf - v);
    if (d < minDiff) { minDiff = d; best = v; }
  }
  return best;
}

export function computeVoltageDivider({ vin, r1K, r2K }) {
  const v = Math.max(0, Number(vin) || 0);
  const r1 = Math.max(0, Number(r1K) || 0);
  const r2 = Math.max(0, Number(r2K) || 0);
  const denom = r1 + r2;
  const vout = denom > 0 ? v * (r2 / denom) : 0;
  const currMa = denom > 0 ? v / denom : 0;
  const pMw = v * currMa;
  const rthK = denom > 0 ? (r1 * r2) / denom : 0;
  return { vout, currMa, pMw, rthK, valid: denom > 0 };
}

export function computeLedResistor({ vcc, vf, mA }) {
  const v = Number(vcc) || 0;
  const f = Number(vf) || 0;
  const i = Number(mA) || 0;
  if (v <= f || i <= 0) {
    return { valid: false, error: 'V_CC phải lớn hơn V_f và dòng I > 0!' };
  }
  const rCalc = (v - f) / (i / 1000);
  const rStd = nearestE24Resistor(rCalc, 'ceil');
  const iActualMa = ((v - f) / rStd) * 1000;
  const pMw = (v - f) * iActualMa;
  return { valid: true, rCalc, rStd, iActualMa, pMw };
}

export function computeRcFilter({ rK, cNf }) {
  const R = Math.max(0.001, Number(rK) || 0) * 1e3;
  const C = Math.max(0.001, Number(cNf) || 0) * 1e-9;
  const tauMs = R * C * 1e3;
  const t90Ms = tauMs * 2.302585;
  const fcHz = 1 / (2 * Math.PI * R * C);
  return { tauMs, t90Ms, fcHz };
}

// IPC-2221A Trace Width + Temperature-Compensated Copper Resistivity
export function computeIpc2221({ I, dT, oz, layer, lengthMm, tAmb }) {
  const curI = Math.max(0.01, Number(I) || 0.1);
  const curDt = Math.max(1, Number(dT) || 10);
  const curOz = Math.max(0.5, Number(oz) || 1);
  const curLenMm = Math.max(1, Number(lengthMm) || 50);
  const curTamb = isFinite(Number(tAmb)) ? Number(tAmb) : 25;

  const k = layer === 'internal' ? 0.024 : 0.048;
  const areaMil2 = Math.pow(curI / (k * Math.pow(curDt, 0.44)), 1 / 0.725);
  const thicknessMil = curOz * 1.378; // 1 oz = 35 um = 1.378 mil
  const widthMil = areaMil2 / thicknessMil;
  const widthMm = widthMil * 0.0254;

  // rho(T) = rho_20 * [1 + alpha * (T_op - 20)]
  const tOp = curTamb + curDt;
  const rhoCu = 1.724e-8 * (1 + 0.00393 * (tOp - 20));
  const areaM2 = areaMil2 * 6.4516e-10;
  const lengthM = curLenMm / 1000;
  const resistanceOhm = areaM2 > 0 ? (rhoCu * lengthM) / areaM2 : 0;
  const vDrop = curI * resistanceOhm;
  const powerLossW = curI * curI * resistanceOhm;

  return { areaMil2, widthMil, widthMm, tOp, resistanceOhm, vDrop, powerLossW, lengthMm: curLenMm,
    ipc2152Note: 'Lưu ý IPC-2152: Nếu có mặt phẳng đồng GND liền kề bên dưới, nhiệt tản tốt hơn 25–40% so với ước tính bảo thủ của IPC-2221.'
  };
}

// Plated Through-Hole Via Current Capacity & Barrel Resistance
export function computeViaCurrent({ drillMm, platingUm, dT, boardThickMm = 1.6, tAmb = 25 }) {
  const d = Math.max(0.1, Number(drillMm) || 0.3);
  const tMm = Math.max(0.01, (Number(platingUm) || 25) / 1000);
  const curDt = Math.max(1, Number(dT) || 10);
  const areaMm2 = Math.PI * tMm * (d + tMm);
  const areaMil2 = areaMm2 / (0.0254 * 0.0254);
  const maxAmp = 0.048 * Math.pow(curDt, 0.44) * Math.pow(areaMil2, 0.725);
  const tOp = tAmb + curDt;
  const rhoCu = 1.724e-8 * (1 + 0.00393 * (tOp - 20));
  const resistanceOhm = (rhoCu * (boardThickMm / 1000)) / (areaMm2 * 1e-6);
  return { areaMil2, maxAmp, resistanceOhm };
}

// Thermal Junction Temperature Calculator (LDO & MOSFET)
export function computeThermal({ mode = 'ldo', vin = 12, vout = 3.3, iLoad = 0.5, rdsOnMohm = 35, duty = 100, thetaJa = 90, tAmb = 25, tJMax = 125 }) {
  const i = Math.max(0, Number(iLoad) || 0);
  const rth = Math.max(1, Number(thetaJa) || 60);
  const ta = isFinite(Number(tAmb)) ? Number(tAmb) : 25;
  const tjLimit = Math.max(50, Number(tJMax) || 125);

  let pLossW = 0;
  let efficiencyPct = 100;
  if (mode === 'ldo') {
    const vIn = Math.max(0, Number(vin) || 0);
    const vOut = Math.max(0, Number(vout) || 0);
    const vDrop = Math.max(0, vIn - vOut);
    pLossW = vDrop * i;
    efficiencyPct = vIn > 0 ? Math.min(100, (vOut / vIn) * 100) : 0;
  } else {
    const rOhm = Math.max(0.0001, (Number(rdsOnMohm) || 30) / 1000);
    const d = Math.max(0, Math.min(100, Number(duty) || 100)) / 100;
    // Conduction loss I^2 * R_DS(on) * D (with ~1.35x hot R_DS(on) derating factor noted separately)
    pLossW = i * i * rOhm * d;
    efficiencyPct = 100;
  }

  const deltaT = pLossW * rth;
  const tJ = ta + deltaT;
  const maxSafePowerW = Math.max(0, (tjLimit - 20 - ta) / rth); // 20°C engineering margin
  let status = 'safe';
  if (tJ >= tjLimit) status = 'danger';
  else if (tJ >= tjLimit - 25) status = 'warn';

  return { pLossW, deltaT, tJ, efficiencyPct, maxSafePowerW, status, tJMax: tjLimit };
}

// Op-Amp Gain & E24 Feedback Resistor Designer
export function computeOpAmp({ topo = 'noninv', targetGain = 10, r1K = 10, vInMv = 100 }) {
  const gReq = Math.max(0.1, Number(targetGain) || 1);
  const r1Ohm = Math.max(100, (Number(r1K) || 10) * 1000);
  const vIn = Number(vInMv) || 0;

  let r2CalcOhm = 0;
  let actualGain = 1;
  let r2StdOhm = 0;

  if (topo === 'noninv') {
    const effG = Math.max(1.01, gReq);
    r2CalcOhm = r1Ohm * (effG - 1);
    r2StdOhm = nearestE24Resistor(r2CalcOhm, 'nearest');
    actualGain = 1 + r2StdOhm / r1Ohm;
  } else if (topo === 'inv') {
    r2CalcOhm = r1Ohm * gReq;
    r2StdOhm = nearestE24Resistor(r2CalcOhm, 'nearest');
    actualGain = -(r2StdOhm / r1Ohm);
  } else {
    // Difference amplifier (matched R1/R2 pairs): Vout = (R2/R1)*(V2 - V1)
    r2CalcOhm = r1Ohm * gReq;
    r2StdOhm = nearestE24Resistor(r2CalcOhm, 'nearest');
    actualGain = r2StdOhm / r1Ohm;
  }

  const errPct = ((Math.abs(actualGain) - gReq) / gReq) * 100;
  const vOutV = (vIn / 1000) * actualGain;
  return { topo, r1Ohm, r2CalcOhm, r2StdOhm, actualGain, errPct, vOutV };
}

// Synchronous Buck Converter Preliminary Design Calculator
export function computeBuckConverter({ vin = 12, vout = 5, iOut = 2, fSwKhz = 500, rippleRatio = 0.3, vRef = 0.8, esrMohm = 30, lFixedUh = null }) {
  const vIn = Math.max(1, Number(vin) || 12);
  const vOut = Math.max(0.5, Number(vout) || 5);
  const iLoad = Math.max(0.05, Number(iOut) || 1);
  const fHz = Math.max(50, Number(fSwKhz) || 500) * 1000;
  const rRatio = Math.max(0.1, Math.min(0.6, Number(rippleRatio) || 0.3));
  const vref = Math.max(0.2, Math.min(vOut - 0.05, Number(vRef) || 0.8));

  if (vIn <= vOut + 0.3) {
    return { valid: false, error: 'Với mạch Buck hạ áp, V_in phải lớn hơn V_out tối thiểu ~0.5V!' };
  }

  const duty = vOut / vIn;
  const deltaIL = iLoad * rRatio;
  // L = Vout * (1 - D) / (f_sw * deltaI_L)
  const lMinH = (vOut * (1 - duty)) / (fHz * deltaIL);
  const lMinUh = lMinH * 1e6;
  const stdInductors = [1, 1.5, 2.2, 3.3, 4.7, 6.8, 10, 15, 22, 33, 47, 68, 100, 150, 220];
  const lStdUh = (lFixedUh && Number(lFixedUh) > 0) ? Number(lFixedUh) : (stdInductors.find(v => v >= lMinUh) || Math.ceil(lMinUh));
  const actualDeltaIL = (vOut * (1 - duty)) / (fHz * (lStdUh * 1e-6));
  const iPeak = iLoad + actualDeltaIL / 2;
  const iSatRec = iPeak * 1.3; // 30% saturation margin

  // Minimum output capacitance for ~1% output voltage ripple (ceramic dominated: deltaV = deltaIL / (8 * f * Cout))
  const targetRippleV = Math.max(0.01, vOut * 0.01);
  const cOutMinUf = (actualDeltaIL / (8 * fHz * targetRippleV)) * 1e6;

  // Feedback divider using R_fb2 = 10 kOhm
  const rFb2Ohm = 10000;
  const rFb1CalcOhm = rFb2Ohm * (vOut / vref - 1);
  const rFb1StdOhm = nearestE24Resistor(rFb1CalcOhm, 'nearest');
  const vOutActual = vref * (1 + rFb1StdOhm / rFb2Ohm);

  const iCrit = actualDeltaIL / 2;
  const mode = iLoad < iCrit ? 'DCM' : 'CCM';
  const dcmWarning = mode === 'DCM'
    ? `Tải nhẹ (I_out = ${iLoad.toFixed(2)}A < I_crit = ${iCrit.toFixed(2)}A): mạch rơi vào chế độ dòng gián đoạn (DCM), nên tăng cuộn cảm L hoặc kiểm tra chế độ PFM của IC.`
    : null;
  const esrOhm = Math.max(0, Number(esrMohm) || 0) / 1000;
  const cOutUsedF = Math.max(cOutMinUf, 10) * 1e-6;
  const vRippleCapMv = (actualDeltaIL / (8 * fHz * cOutUsedF)) * 1000;
  const vRippleEsrMv = actualDeltaIL * esrOhm * 1000;
  const vRippleTotalMv = +(vRippleCapMv + vRippleEsrMv).toFixed(2);

  return {
    valid: true,
    duty,
    deltaIL: actualDeltaIL,
    lMinUh,
    lStdUh,
    iPeak,
    iSatRec,
    iCrit,
    mode,
    dcmWarning,
    cOutMinUf,
    esrMohm: Number(esrMohm) || 0,
    vRippleCapMv: +vRippleCapMv.toFixed(2),
    vRippleEsrMv: +vRippleEsrMv.toFixed(2),
    vRippleTotalMv,
    rFb2Ohm,
    rFb1StdOhm,
    vOutActual
  };
}

// Microstrip Single-Ended (50 Ohm) & Edge-Coupled Differential (90 Ohm) Solver (Hammerstad-Jensen + IPC-2141)
export function microstripZ0(wMm, hMm, er, tMm = 0.035) {
  // Effective width correction for finite copper thickness t
  const u0 = wMm / hMm;
  const dt = (tMm / Math.PI) * Math.log(1 + (4 * Math.E) / ((tMm / hMm) * Math.pow(1 / Math.tanh(Math.sqrt(6.517 * u0)), 2)));
  const wEff = wMm + dt * 0.5 * (1 + 1 / Math.cosh(Math.sqrt(er - 1)));
  const u = Math.max(0.01, wEff / hMm);

  const a = 1 + (1 / 49) * Math.log((Math.pow(u, 4) + Math.pow(u / 52, 2)) / (Math.pow(u, 4) + 0.432)) + (1 / 18.7) * Math.log(1 + Math.pow(u / 18.1, 3));
  const b = 0.564 * Math.pow((er - 0.9) / (er + 3), 0.053);
  const erEff = (er + 1) / 2 + ((er - 1) / 2) * Math.pow(1 + 10 / u, -a * b);

  const f1 = 6 + (2 * Math.PI - 6) * Math.exp(-Math.pow(30.666 / u, 0.7528));
  const z0 = (60 / Math.sqrt(erEff)) * Math.log(f1 / u + Math.sqrt(1 + Math.pow(2 / u, 2)));
  return { z0, erEff };
}

export function computeMicrostripImpedance({ targetZ0 = 50, targetZdiff = 90, hMm = 0.21, er = 4.6, tMm = 0.035, spacingMm = 0.15 }) {
  const h = Math.max(0.04, Number(hMm) || 0.21);
  const e = Math.max(2.0, Number(er) || 4.6);
  const t = Math.max(0.017, Number(tMm) || 0.035);
  const zTarget = Math.max(25, Math.min(120, Number(targetZ0) || 50));
  const zDiffTarget = Math.max(60, Math.min(150, Number(targetZdiff) || 90));
  const s = Math.max(0.1, Number(spacingMm) || 0.15);

  // Binary search W for single-ended Z0 (Z0 decreases monotonically with W)
  let lo = 0.03, hi = h * 12;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    const { z0 } = microstripZ0(mid, h, e, t);
    if (z0 > zTarget) lo = mid; else hi = mid;
  }
  const wSingleMm = (lo + hi) / 2;
  const singleRes = microstripZ0(wSingleMm, h, e, t);

  // Binary search W_diff for edge-coupled differential Zdiff ≈ 2 * Z0 * (1 - 0.48 * exp(-0.96 * S / H))
  const couplingFactor = 1 - 0.48 * Math.exp(-0.96 * (s / h));
  const reqZ0ForDiff = zDiffTarget / (2 * couplingFactor);
  lo = 0.03; hi = h * 12;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    const { z0 } = microstripZ0(mid, h, e, t);
    if (z0 > reqZ0ForDiff) lo = mid; else hi = mid;
  }
  const wDiffMm = (lo + hi) / 2;
  const diffSingleRes = microstripZ0(wDiffMm, h, e, t);
  const zDiffActual = 2 * diffSingleRes.z0 * couplingFactor;

  // LPI Solder Mask dielectric loading (er_mask ≈ 3.5, thickness ~20um) lowers Z0 by ~2-4 Ohm
  const erEffMasked = singleRes.erEff + 0.14 * (3.5 - 1) * Math.min(1, 0.025 / h);
  const z0WithMask = singleRes.z0 * Math.sqrt(singleRes.erEff / erEffMasked);
  const maskDropOhm = +(singleRes.z0 - z0WithMask).toFixed(2);

  return {
    wSingleMm,
    wSingleMil: wSingleMm / 0.0254,
    erEff: singleRes.erEff,
    erEffMasked,
    z0WithMask: +z0WithMask.toFixed(2),
    maskDropOhm,
    wDiffMm,
    wDiffMil: wDiffMm / 0.0254,
    spacingMm: s,
    spacingMil: s / 0.0254,
    zDiffActual
  };
}

// Crystal Load Capacitance Calculator: C1 = C2 = 2 * (C_L - C_stray)
export function computeCrystalLoadCaps({ cLoadPf = 12, cStrayPf = 4 }) {
  const cl = Math.max(4, Number(cLoadPf) || 12);
  const cs = Math.max(1, Number(cStrayPf) || 4);
  const cExactPf = Math.max(0, 2 * (cl - cs));
  const cStdPf = nearestStdCapPf(cExactPf);
  const actualClPf = cStdPf / 2 + cs;
  return { cExactPf, cStdPf, actualClPf };
}
