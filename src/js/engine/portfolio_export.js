// Phase 4 (v10.0): Print-Ready Hardware Engineer Mastery Portfolio & PDF Certificate Generator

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
    const shortName = String(a.label || '').split(' ')[0].replace(',', '');
    return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="${anchor}" font-family="monospace" font-size="9" font-weight="700" fill="#1e293b">${escapeHtml(shortName)} ${a.pct || 0}%</text>`;
  }).join('');

  return `<svg viewBox="0 0 300 246" width="280" height="230" xmlns="http://www.w3.org/2000/svg">${rings}${spokes}<polygon points="${dataPts}" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2.2" />${labels}</svg>`;
}

/**
 * Generates a self-contained A4 print-ready Engineer Mastery Portfolio HTML document
 * that works 100% offline for Save-as-PDF via browser print dialog.
 */
export function generatePortfolioHtml({ stats, radar, fsrsSummary, streakDays = 1, dateStr = new Date().toISOString().slice(0, 10) }) {
  const radarSvg = buildRadarSvg(radar || []);
  const rows = [
    ['Lộ trình Thực hành (30 Chặng)', `${stats.doneSteps}/${stats.totalSteps} bước`],
    ['Dự án Capstone Thực chiến', `${stats.doneCapstones}/${stats.totalCapstones} dự án`],
    ['Thử thách Thiết kế Tự chấm', `${stats.doneDesignChallenges}/${stats.totalDesignChallenges} bài`],
    ['Phòng Lab PCB CAD & Sandbox', `${stats.doneLabLevels}/${stats.totalLabLevels} màn`],
    ['Săn lỗi Sơ đồ & PCB Bug Hunt', `${stats.doneSchBugs + stats.donePcbBugs}/${stats.totalSchBugs + stats.totalPcbBugs} tình huống`],
    ['Kỷ lục Đánh giá / Mock Interview', `${stats.quizBest || 0}%`],
    ['Độ bền Trí nhớ FSRS', `${fsrsSummary?.avgRetentionPct ?? 100}% (${fsrsSummary?.masteredCount ?? 0} thẻ vững)`]
  ];

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>AltiumLab — Hồ sơ Năng lực Kỹ sư Phần cứng (${escapeHtml(dateStr)})</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #ffffff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 14px; margin-bottom: 20px; }
    .brand { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0284c7; font-family: monospace; }
    h1 { margin: 4px 0 0; font-size: 22px; color: #0f172a; }
    .badge { background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; padding: 6px 12px; border-radius: 8px; font-weight: 700; font-size: 12px; font-family: monospace; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .kpi { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; }
    .kpi-lbl { font-size: 10px; text-transform: uppercase; color: #475569; font-weight: 700; }
    .kpi-val { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 3px; font-family: monospace; }
    .main-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; align-items: start; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; color: #334155; font-size: 11px; text-transform: uppercase; }
    .radar-box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px; text-align: center; background: #f8fafc; }
    .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AltiumLab Academy v10.0 • Hardware Engineer Portfolio</div>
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
      <div style="font-size:11px;font-weight:700;color:#334155;margin-bottom:6px;font-family:monospace;">BIỂU ĐỒ RADAR 7 TRỤC NĂNG LỰC</div>
      ${radarSvg}
    </div>
  </div>

  <div class="footer">
    <span>Xuất ngày: ${escapeHtml(dateStr)} • Offline PWA Verified</span>
    <span class="no-print"><button onclick="window.print()" style="padding:6px 12px;border-radius:6px;border:1px solid #0284c7;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;">In / Lưu thành PDF</button></span>
  </div>
</body>
</html>`;
}
