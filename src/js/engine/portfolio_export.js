// Phase 4 (v15.0): Print-Ready A4 Hardware Engineer Mastery Portfolio & PDF Certificate Generator

import { escapeHtml } from '../store.js';

function buildRadarSvg(axesData = []) {
  const cx = 150, cy = 122, R = 74;
  const n = Math.max(1, axesData.length);
  const ptAt = (i, frac) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return { x: cx + Math.cos(ang) * R * frac, y: cy + Math.sin(ang) * R * frac };
  };

  const rings = [0.25, 0.5, 0.75, 1.0].map((f) => {
    const pts = axesData.map((_, i) => {
      const p = ptAt(i, f);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1" />`;
  }).join('');

  const spokes = axesData.map((_, i) => {
    const p = ptAt(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#cbd5e1" stroke-width="1" />`;
  }).join('');

  const dataPts = axesData.map((a, i) => {
    const p = ptAt(i, Math.max(0.08, (a.pct || 0) / 100));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  const labels = axesData.map((a, i) => {
    const p = ptAt(i, 1.24);
    const anchor = Math.abs(p.x - cx) < 12 ? 'middle' : p.x > cx ? 'start' : 'end';
    const shortById = { basics: 'Nền tảng', schematic_ds: 'Sơ đồ/DS', pcb_2l: 'PCB 2L', analog_power: 'Analog', bringup_debug: 'Debug', si_pi_4l: 'SI/PI' };
    const shortName = shortById[a.id] || String(a.label || '').split(' ')[0].replace(',', '');
    return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="${anchor}" font-family="monospace" font-size="9" font-weight="700" fill="#1e293b">${escapeHtml(shortName)} ${a.pct || 0}%</text>`;
  }).join('');

  return `<svg viewBox="0 0 300 246" width="280" height="230" xmlns="http://www.w3.org/2000/svg">${rings}${spokes}<polygon points="${dataPts}" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2.2" />${labels}</svg>`;
}

/**
 * Generates a self-contained A4 print-ready Engineer Mastery Portfolio HTML document
 * including Skill Radar, 6 PCB Lab levels, 6 Post-Mortem cases, 10 Design Challenges,
 * and Capstone Mini-Project Certificate. Works 100% offline for Save-as-PDF.
 */
export function generatePortfolioHtml({
  stats,
  radar,
  fsrsSummary,
  streakDays = 1,
  dateStr = new Date().toISOString().slice(0, 10),
  labLevels = [],
  postMortems = [],
  designChallenges = [],
  capstoneStatus = null,
  debugCases = []
}) {
  const radarSvg = buildRadarSvg(radar || []);
  const rows = [
    ['Lộ trình Thực hành (30 Chặng)', `${stats.doneSteps}/${stats.totalSteps} bước`],
    ['Dự án Capstone Thực chiến', `${stats.doneCapstones}/${stats.totalCapstones} tiêu chí`],
    ['Thử thách Thiết kế Tự chấm', `${stats.doneDesignChallenges}/${stats.totalDesignChallenges} bài`],
    ['Phòng Lab PCB CAD & Sandbox', `${stats.doneLabLevels}/${stats.totalLabLevels} màn`],
    ['Săn lỗi Sơ đồ & PCB Bug Hunt', `${stats.doneSchBugs + stats.donePcbBugs}/${stats.totalSchBugs + stats.totalPcbBugs} tình huống`],
    ['Kỷ lục Đánh giá / Mock Interview', `${stats.quizBest || 0} câu đúng/phiên`],
    ['Phỏng vấn Thực chiến Bench Debug', `${stats.doneDebugCases || 0}/${stats.totalDebugCases || 5} ca`],
    ['Độ bền Trí nhớ FSRS', `${fsrsSummary?.avgRetentionPct ?? 100}% (${fsrsSummary?.masteredCount ?? 0} thẻ vững)`]
  ];

  const labHtml = labLevels.length > 0 ? `
    <section class="section">
      <h2>1. Kết quả 6 Màn Phòng Lab PCB CAD (DRC &amp; SI/PI)</h2>
      <div class="card-grid-3">
        ${labLevels.map(lv => `
          <div class="item-card ${lv.score != null ? 'ok' : ''}">
            <div class="item-top">
              <span class="mono">${escapeHtml(lv.num)}</span>
              <span class="pill ${lv.score != null ? 'pill-ok' : 'pill-wait'}">${lv.score != null ? `${lv.score}/100` : 'Chưa đạt'}</span>
            </div>
            <div class="item-title">${escapeHtml(lv.title)}</div>
          </div>
        `).join('')}
      </div>
    </section>` : '';

  const pmHtml = postMortems.length > 0 ? `
    <section class="section">
      <h2>2. 6 Ca Chết mạch Thực tế (Post-Mortem Lab)</h2>
      <div class="card-grid-3">
        ${postMortems.map(pm => `
          <div class="item-card ${pm.solved ? 'ok' : ''}">
            <div class="item-top">
              <span class="mono">${escapeHtml(pm.code)}</span>
              <span class="pill ${pm.solved ? 'pill-ok' : 'pill-wait'}">${pm.solved ? 'Đã chẩn đoán' : 'Chưa giải'}</span>
            </div>
            <div class="item-title">${escapeHtml(pm.title)}</div>
          </div>
        `).join('')}
      </div>
    </section>` : '';

  const dcHtml = designChallenges.length > 0 ? `
    <section class="section">
      <h2>3. 10 Thử thách Thiết kế Tự chấm (Design Challenges)</h2>
      <div class="card-grid-2">
        ${designChallenges.map((dc, idx) => `
          <div class="dc-row ${dc.solved ? 'ok' : ''}">
            <span><strong class="mono">#${String(idx + 1).padStart(2, '0')}</strong> ${escapeHtml(dc.title)}</span>
            <span class="pill ${dc.solved ? 'pill-ok' : 'pill-wait'}">${dc.solved ? 'Đạt' : 'Chưa giải'}</span>
          </div>
        `).join('')}
      </div>
    </section>` : '';


  const dbgHtml = debugCases.length > 0 ? `
    <section class="section">
      <h2>4. 5 Ca Phỏng vấn Thực chiến Bench Debug</h2>
      <div class="card-grid-3">
        ${debugCases.map(dc => `
          <div class="item-card ${dc.solved ? 'ok' : ''}">
            <div class="item-top">
              <span class="mono">${escapeHtml(dc.code)}</span>
              <span class="pill ${dc.solved ? 'pill-ok' : 'pill-wait'}">${dc.solved ? 'Đã xử lý' : 'Chưa giải'}</span>
            </div>
            <div class="item-title">${escapeHtml(dc.title)}</div>
          </div>
        `).join('')}
      </div>
    </section>` : '';

  const certHtml = capstoneStatus ? `
    <div class="cert-box ${capstoneStatus.isCertified ? 'cert-ok' : ''}">
      <div>
        <div class="cert-tag">${capstoneStatus.isCertified ? '★ CHỨNG CHỈ MINI DỰ ÁN ĐÃ MỞ KHÓA' : 'DỰ ÁN LIÊN HOÀN 4 BƯỚC'}</div>
        <div class="cert-title">Mạch Nguồn 12V → 3.3V cho ESP32 (Tab 4 → Tab 2 → Tab 3 → Hồ sơ)</div>
      </div>
      <div class="pill ${capstoneStatus.isCertified ? 'pill-gold' : 'pill-wait'}">${capstoneStatus.completedCount}/${capstoneStatus.total} bước (${capstoneStatus.pct}%)</div>
    </div>` : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>AltiumLab v16.2 — Hồ sơ Năng lực Kỹ sư Phần cứng (${escapeHtml(dateStr)})</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; background: #ffffff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 14px; }
    .brand { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0284c7; font-family: monospace; }
    h1 { margin: 3px 0 0; font-size: 20px; color: #0f172a; }
    h2 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #0284c7; font-family: monospace; }
    .badge { background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; padding: 5px 10px; border-radius: 8px; font-weight: 700; font-size: 11px; font-family: monospace; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
    .kpi { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; }
    .kpi-lbl { font-size: 9.5px; text-transform: uppercase; color: #475569; font-weight: 700; }
    .kpi-val { font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px; font-family: monospace; }
    .main-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; align-items: start; margin-bottom: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    th, td { text-align: left; padding: 6.5px 8px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; color: #334155; font-size: 10px; text-transform: uppercase; }
    .radar-box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; text-align: center; background: #f8fafc; }
    .cert-box { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; margin-bottom: 14px; }
    .cert-box.cert-ok { border-color: #f59e0b; background: #fffbeb; }
    .cert-tag { font-size: 9.5px; font-weight: 800; color: #b45309; font-family: monospace; }
    .cert-title { font-size: 12px; font-weight: 700; color: #0f172a; margin-top: 2px; }
    .section { margin-top: 12px; break-inside: avoid; }
    .card-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
    .card-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .item-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 7px 9px; background: #f8fafc; }
    .item-card.ok, .dc-row.ok { border-color: #10b981; background: #ecfdf5; }
    .item-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 10px; }
    .item-title { font-size: 11px; font-weight: 700; color: #0f172a; margin-top: 3px; line-height: 1.3; }
    .dc-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 1px solid #e2e8f0; border-radius: 7px; padding: 5px 8px; font-size: 10.5px; background: #f8fafc; }
    .mono { font-family: monospace; font-weight: 700; color: #334155; }
    .pill { font-family: monospace; font-size: 9.5px; font-weight: 700; padding: 2px 6px; border-radius: 999px; white-space: nowrap; }
    .pill-ok { background: #d1fae5; color: #065f46; border: 1px solid #10b981; }
    .pill-gold { background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; }
    .pill-wait { background: #e2e8f0; color: #475569; }
    .footer { margin-top: 16px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 10.5px; color: #64748b; display: flex; justify-content: space-between; align-items: center; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AltiumLab Academy v16.2 • Hardware Engineer Portfolio</div>
      <h1>Hồ sơ Năng lực Thiết kế Điện tử &amp; PCB</h1>
    </div>
    <div class="badge">${escapeHtml(stats.rankTitle || 'Kỹ sư Phần cứng')}</div>
  </div>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-lbl">Tổng tiến độ</div><div class="kpi-val">${stats.pct || 0}%</div></div>
    <div class="kpi"><div class="kpi-lbl">Điểm kinh nghiệm</div><div class="kpi-val">${stats.xp || 0} XP</div></div>
    <div class="kpi"><div class="kpi-lbl">Chuỗi ngày học</div><div class="kpi-val">${streakDays} ngày</div></div>
    <div class="kpi"><div class="kpi-lbl">Ghi nhớ FSRS</div><div class="kpi-val">${fsrsSummary?.avgRetentionPct ?? 100}%</div></div>
  </div>

  ${certHtml}

  <div class="main-grid">
    <div>
      <table>
        <thead><tr><th>Hạng mục Năng lực</th><th>Kết quả Xác thực</th></tr></thead>
        <tbody>
          ${rows.map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td style="font-family:monospace;">${escapeHtml(v)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="radar-box">
      <div style="font-size:10.5px;font-weight:700;color:#334155;margin-bottom:4px;font-family:monospace;">BIỂU ĐỒ RADAR NĂNG LỰC KỸ SƯ</div>
      ${radarSvg}
    </div>
  </div>

  ${labHtml}
  ${pmHtml}
  ${dcHtml}
  ${dbgHtml}

  <div class="footer">
    <span>Xuất ngày: ${escapeHtml(dateStr)} • AltiumLab Academy v16.2 Offline PWA Verified</span>
    <span class="no-print"><button onclick="window.print()" style="padding:6px 12px;border-radius:6px;border:1px solid #0284c7;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;">In / Lưu thành PDF (A4)</button></span>
  </div>
</body>
</html>`;
}
