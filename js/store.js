// Centralized Persistent Store, v1->v2 Migration, Inline Glossary Tooltip Engine, Toast, Theme & 6-Axis Skill Radar

export const STORAGE_KEY = 'altiumlab_progress_v2';
export const LEGACY_STORAGE_KEY = 'altiumlab_progress_v1';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Inline Glossary Tooltip dictionary (populated cleanly for beginner-friendly hover/tap explanations)
export const INLINE_TIPS = {
  'DC Bias': 'Hiện tượng tụ gốm giảm dung lượng thực khi đặt điện áp DC sát ngưỡng chịu đựng. Giải pháp: chọn tụ X5R/X7R có V_rated ≥ 2× V_mạch.',
  'ESR': 'Equivalent Series Resistance — điện trở nội nối tiếp của tụ. ESR càng thấp tụ càng mát và lọc Ripple nguồn xung càng sạch.',
  'Open-Drain': 'Chân tín hiệu chỉ tự kéo xuống 0V (GND), không tự đẩy lên 3.3V nên bắt buộc phải có điện trở kéo lên (Pull-up).',
  'Pull-up': 'Điện trở nối từ đường tín hiệu lên nguồn dương (+3V3) để giữ mức logic 1 ổn định, chống nhiễu thả nổi.',
  'Pull-down': 'Điện trở nối từ chân điều khiển (như Gate MOSFET) xuống GND để giữ mạch TẮT chắc chắn khi MCU đang khởi động.',
  'Hot Loop': 'Vòng dòng xung dI/dt cực cao giữa tụ đầu vào C_in và IC Buck. Phải đặt sát nhau để thu nhỏ diện tích vòng, tránh nhiễu EMI.',
  'Return Current': 'Ở tần số cao (> 1 MHz), dòng điện hồi tiếp chạy sát ngay bên dưới dây tín hiệu trên mặt phẳng GND (đường có điện cảm nhỏ nhất).',
  'θ_JA': 'Điện trở nhiệt tiếp giáp–môi trường (°C/W). Cho biết chip nóng thêm bao nhiêu °C cho mỗi 1 Watt tỏa nhiệt: T_J = T_A + P × θ_JA.',
  'Dropout': 'Mức điện áp chênh lệch tối thiểu (V_in − V_out) để IC ổn áp tuyến tính LDO còn hoạt động ổn định.',
  'Flyback': 'Diode mắc song song ngược chiều với cuộn dây Relay/Quạt để xả xung áp ngược hàng trăm Volt khi ngắt điện, bảo vệ MOSFET.',
  'Thermal Relief': 'Kiểu nối pad vào mặt phẳng đồng bằng 4 cầu đồng mỏng hình chữ thập, tránh hút nhiệt làm khó hàn hoặc dựng đứng linh kiện (Tombstoning).',
  'Fiducial': '3 dấu tròn đồng trần đặt trên bo PCB để camera máy gắp linh kiện tự động (Pick & Place) căn tọa độ chính xác.',
  'Kelvin Sense': 'Kỹ thuật lấy 2 dây đo áp trực tiếp từ đúng 2 đầu pad điện trở Shunt để loại bỏ sai số sụt áp trên dây đồng tải dòng lớn.',
  'Power Path': 'Mạch tự động chuyển nguồn giữa USB và Pin (dùng P-MOSFET + Schottky) giúp bo mạch vừa chạy bằng USB vừa sạc pin mà không sập MCU.',
  'Current Limit': 'Giới hạn dòng tối đa trên bộ nguồn đa năng (vd đặt 80 mA khi cấp nguồn bo mới) giúp bo mạch không cháy khói nếu lỡ chập.',
  'Breadboard': 'Bảng cắm thử không cần hàn thiếc: 5 lỗ cùng một cột ở vùng giữa nối liền nhau bên dưới, còn 2 hàng viền đỏ/xanh chạy dọc làm thanh nguồn +/-.',
  'Decoupling': 'Tụ gốm 100nF đặt sát chân nguồn IC (< 5 mm) đóng vai trò "bình tích điện mini" cấp xung dòng tức thời và dập nhiễu cao tần.',
  'Ratsnest': 'Các sợi dây nét đứt gợi ý trên Altium PCB báo hiệu những chân cùng tên Net vẫn chưa được nối đồng.',
  'KVL/KCL': 'Hai định luật mạch điện cơ bản: KVL (tổng điện áp quanh 1 vòng kín = 0) và KCL (tổng dòng chảy vào 1 nút = tổng dòng chảy ra).',
  'TVS': 'Diode bảo vệ tĩnh điện ESD phản ứng cực nhanh (< 1 ns), xả xung hàng nghìn Volt từ tay người xuống GND trước khi đánh vào IC.'
};

export function annotateGlossaryHtml(rawText) {
  let html = escapeHtml(rawText);
  // Sort longest terms first to prevent partial overlaps
  const keys = Object.keys(INLINE_TIPS).sort((a, b) => b.length - a.length);
  keys.forEach((term, idx) => {
    const escapedTerm = escapeHtml(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\w>])${escapedTerm}(?![\\w<])`, 'g');
    html = html.replace(re, `__GTIP_${idx}__`);
  });
  keys.forEach((term, idx) => {
    const token = `__GTIP_${idx}__`;
    if (html.includes(token)) {
      const btn = `<button type="button" class="glossary-tip inline border-b border-dotted border-sky-400 text-sky-300 hover:text-amber-300 font-medium cursor-help" data-tip-term="${escapeHtml(term)}">${escapeHtml(term)}</button>`;
      html = html.split(token).join(btn);
    }
  });
  return html;
}

export function createDefaultState() {
  return {
    activeView: 'curriculum',
    activeTrackId: 'track-0',
    activeStageId: 'stage-0a',
    onboardingDone: false,
    userLevel: 'zero',       // 'zero' | 'beginner' | 'junior' | 'mid'
    focusMode: true,         // Beginner focus mode: highlights current track & hides intimidating advanced tracks until toggled
    completedSteps: {},
    solvedStageChecks: {},
    completedCapstones: {},
    completedBenchLabs: {},  // Real-world at-home 300k kit experiments
    completedMissions: {},
    completedLabLevels: {},  // { 'lvl-1': bestScore, ... }
    solvedPcbBugs: {},       // { 'pbug-1': true, ... }
    solvedSchMissions: {},   // { 'sm-1': true, ... }
    solvedSchBugs: {},       // { 'sbug-1': true, ... }
    drillStreak: 0,
    drillBest: 0,
    drillTotal: 0,
    drillCorrect: 0,
    quizBest: 0,
    quizAxisScores: {},
    missedQuestions: {},
    theme: 'dark'
  };
}

export const appState = createDefaultState();

export const progressMeta = {
  stages: [],
  capstones: [],
  benchLabsCount: 6,
  schMissionsCount: 12,
  schBugsCount: 8,
  labMissionsCount: 5,
  labLevelsCount: 4,
  pcbBugsCount: 5,
  quizQuestions: []
};

const listeners = new Set();
export function onStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notifyStateChange(reason = 'update') {
  listeners.forEach(fn => {
    try { fn(reason); } catch (e) { console.error(e); }
  });
}

export function loadState() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      Object.assign(appState, createDefaultState(), parsed);
      return;
    }
    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawV1) {
      const old = JSON.parse(rawV1);
      const migrated = createDefaultState();
      migrated.theme = old.theme || 'dark';
      migrated.drillBest = old.drillBest || 0;
      migrated.quizBest = old.quizBest || 0;
      migrated.completedMissions = old.completedMissions || {};
      migrated.solvedSchMissions = old.solvedSchMissions || {};
      const stageMap = { 'stage-1': 'stage-5', 'stage-2': 'stage-6', 'stage-3': 'stage-7', 'stage-4': 'stage-8', 'stage-5': 'stage-9', 'stage-6': 'stage-9' };
      if (old.solvedStageChecks) {
        for (const [k, v] of Object.entries(old.solvedStageChecks)) {
          if (v && stageMap[k]) migrated.solvedStageChecks[stageMap[k]] = true;
        }
      }
      Object.assign(appState, migrated);
      saveState();
    }
  } catch (e) { /* Sandbox safe */ }
}

export function saveState() {
  try {
    const payload = {
      activeTrackId: appState.activeTrackId,
      activeStageId: appState.activeStageId,
      onboardingDone: appState.onboardingDone,
      userLevel: appState.userLevel,
      focusMode: appState.focusMode,
      completedSteps: appState.completedSteps,
      solvedStageChecks: appState.solvedStageChecks,
      completedCapstones: appState.completedCapstones,
      completedBenchLabs: appState.completedBenchLabs,
      completedMissions: appState.completedMissions,
      completedLabLevels: appState.completedLabLevels,
      solvedPcbBugs: appState.solvedPcbBugs,
      solvedSchMissions: appState.solvedSchMissions,
      solvedSchBugs: appState.solvedSchBugs,
      drillBest: appState.drillBest,
      quizBest: appState.quizBest,
      quizAxisScores: appState.quizAxisScores,
      missedQuestions: appState.missedQuestions,
      theme: appState.theme
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) { /* Sandbox safe */ }
  updateGlobalProgress();
  notifyStateChange('save');
}

export function computeGlobalStats() {
  const totalSteps = progressMeta.stages.reduce((a, s) => a + (s.steps?.length || 0), 0) || 72;
  const totalStages = progressMeta.stages.length || 24;
  const totalCapChecks = progressMeta.capstones.reduce((a, c) => a + (c.checklist?.length || 0), 0) || 20;

  const doneSteps = Object.values(appState.completedSteps || {}).filter(Boolean).length;
  const doneChecks = Object.values(appState.solvedStageChecks || {}).filter(Boolean).length;
  const doneCaps = Object.values(appState.completedCapstones || {}).filter(Boolean).length;
  const doneBench = Object.values(appState.completedBenchLabs || {}).filter(Boolean).length;
  const doneSchMissions = Object.values(appState.solvedSchMissions || {}).filter(Boolean).length;
  const doneSchBugs = Object.values(appState.solvedSchBugs || {}).filter(Boolean).length;
  const doneLabMissions = Object.values(appState.completedMissions || {}).filter(Boolean).length;
  const doneLabLevels = Object.keys(appState.completedLabLevels || {}).length;
  const donePcbBugs = Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length;

  const totalItems = totalSteps + totalStages + totalCapChecks + progressMeta.benchLabsCount +
    progressMeta.schMissionsCount + progressMeta.schBugsCount +
    progressMeta.labMissionsCount + progressMeta.labLevelsCount + progressMeta.pcbBugsCount;

  const doneItems = doneSteps + doneChecks + doneCaps + doneBench +
    doneSchMissions + doneSchBugs + doneLabMissions + doneLabLevels + donePcbBugs;

  const pct = Math.min(100, Math.round((doneItems / Math.max(1, totalItems)) * 100));
  const xp = doneSteps * 15 + doneChecks * 30 + doneCaps * 25 + doneBench * 30 +
    doneSchMissions * 25 + doneSchBugs * 45 +
    doneLabMissions * 30 + doneLabLevels * 60 + donePcbBugs * 45 +
    (appState.drillBest || 0) * 10 + (appState.quizBest || 0) * 20;

  let rankTitle = 'Khởi đầu từ Zero';
  if (xp >= 2800) rankTitle = 'Kỹ sư Phần cứng Thành thạo (Senior)';
  else if (xp >= 1500) rankTitle = 'Kỹ sư Thiết kế Mạch (Mid-level)';
  else if (xp >= 700) rankTitle = 'Kỹ sư PCB Sơ cấp (Junior)';
  else if (xp >= 200) rankTitle = 'Thực tập sinh Điện tử';

  return { pct, xp, rankTitle, doneItems, totalItems };
}

export function updateGlobalProgress() {
  const { pct, xp } = computeGlobalStats();
  const txt = document.getElementById('header-progress-text');
  const bar = document.getElementById('header-progress-bar');
  if (txt) txt.textContent = `${pct}% • ${xp} XP`;
  if (bar) bar.style.width = `${pct}%`;
}

export function computeSkillRadar() {
  const axes = [
    { id: 'basics', label: 'Điện tử nền tảng', track: 'track-0', stageIds: ['stage-0a', 'stage-0b', 'stage-0c', 'stage-0d', 'stage-1', 'stage-2', 'stage-3'] },
    { id: 'schematic_ds', label: 'Đọc mạch & Datasheet', track: 'track-1', stageIds: ['stage-4', 'stage-6'] },
    { id: 'pcb_2l', label: 'Altium & PCB 2 lớp', track: 'track-2', stageIds: ['stage-5', 'stage-7', 'stage-8', 'stage-9'] },
    { id: 'analog_power', label: 'Analog, Buck & Pin', track: 'track-3', stageIds: ['stage-10', 'stage-11', 'stage-12', 'stage-14b'] },
    { id: 'bringup_debug', label: 'Bring-up & Debug', track: 'track-3', stageIds: ['stage-13', 'stage-14'] },
    { id: 'si_pi_4l', label: 'SI/PI, 4 lớp & Hệ thống', track: 'track-4', stageIds: ['stage-15', 'stage-16', 'stage-17', 'stage-18', 'stage-19'] }
  ];

  return axes.map(ax => {
    let earned = 0;
    let maxPts = 0;

    for (const stId of ax.stageIds) {
      const st = progressMeta.stages.find(s => s.id === stId);
      if (!st) continue;
      maxPts += (st.steps.length * 10) + 20;
      st.steps.forEach(step => { if (appState.completedSteps[step.id]) earned += 10; });
      if (appState.solvedStageChecks[stId]) earned += 20;
    }

    const qStat = appState.quizAxisScores?.[ax.id];
    if (qStat && qStat.total > 0) {
      maxPts += 40;
      earned += Math.round((qStat.ok / qStat.total) * 40);
    } else {
      maxPts += 20;
    }

    if (ax.id === 'schematic_ds') {
      maxPts += 40;
      earned += Math.min(40, Object.values(appState.solvedSchBugs || {}).filter(Boolean).length * 8 + Object.values(appState.solvedSchMissions || {}).filter(Boolean).length * 5);
    }
    if (ax.id === 'pcb_2l') {
      maxPts += 40;
      earned += Math.min(40, Object.values(appState.completedMissions || {}).filter(Boolean).length * 6 + ((appState.completedLabLevels?.['lvl-1'] || 0) >= 80 ? 15 : 0));
    }
    if (ax.id === 'analog_power') {
      maxPts += 30;
      earned += ((appState.completedLabLevels?.['lvl-3'] || 0) >= 75 ? 30 : 0);
    }
    if (ax.id === 'si_pi_4l') {
      maxPts += 40;
      earned += ((appState.completedLabLevels?.['lvl-4'] || 0) >= 75 ? 25 : 0) + Math.min(15, Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length * 5);
    }
    if (ax.id === 'bringup_debug') {
      maxPts += 30;
      earned += Math.min(30, Object.values(appState.solvedSchBugs || {}).filter(Boolean).length * 4 + Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length * 4 + Object.values(appState.completedBenchLabs || {}).filter(Boolean).length * 4);
    }

    const pct = maxPts > 0 ? Math.min(100, Math.round((earned / maxPts) * 100)) : 0;
    return { ...ax, pct };
  });
}

export function recordQuestionOutcome(qId, axis, isCorrect) {
  if (!appState.quizAxisScores) appState.quizAxisScores = {};
  if (!appState.quizAxisScores[axis]) appState.quizAxisScores[axis] = { ok: 0, total: 0 };
  appState.quizAxisScores[axis].total++;
  if (isCorrect) appState.quizAxisScores[axis].ok++;

  if (!appState.missedQuestions) appState.missedQuestions = {};
  if (!isCorrect) {
    const prev = appState.missedQuestions[qId] || { wrongCount: 0, streakToClear: 0 };
    appState.missedQuestions[qId] = { wrongCount: prev.wrongCount + 1, streakToClear: 0 };
  } else if (appState.missedQuestions[qId]) {
    appState.missedQuestions[qId].streakToClear++;
    if (appState.missedQuestions[qId].streakToClear >= 2) {
      delete appState.missedQuestions[qId];
    }
  }
  saveState();
}

export function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  while (container.children.length >= 2) {
    container.firstElementChild?.remove();
  }
  const div = document.createElement('div');
  const clsMap = { success: 'toast-success', warn: 'toast-warn', error: 'toast-error', info: 'toast-info' };
  div.className = `toast-enter toast-item ${clsMap[type] || clsMap.info}`;
  div.textContent = msg;
  container.appendChild(div);
  setTimeout(() => {
    div.style.opacity = '0';
    div.style.transform = 'translateY(8px)';
    div.style.transition = 'all 0.25s';
    setTimeout(() => div.remove(), 260);
  }, 2800);
}

export function applyTheme(theme) {
  const isLight = theme === 'light';
  const root = document.documentElement;
  root.classList.toggle('light', isLight);
  root.classList.toggle('dark', !isLight);
  appState.theme = isLight ? 'light' : 'dark';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f1f5f9' : '#0b0f17');

  const label = document.getElementById('theme-toggle-label');
  const icon = document.getElementById('theme-toggle-icon');
  if (label) label.textContent = isLight ? 'Tối' : 'Sáng';
  if (icon) {
    icon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');
    if (window.lucide) window.lucide.createIcons();
  }
}

let viewChangeCallback = null;
export function setViewChangeCallback(fn) { viewChangeCallback = fn; }

export function switchView(viewName, subAction = null) {
  appState.activeView = viewName;
  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
  document.querySelectorAll('.tab-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  if (viewChangeCallback) viewChangeCallback(viewName, subAction);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function resetAllProgress() {
  const currentTheme = appState.theme;
  const fresh = createDefaultState();
  fresh.theme = currentTheme;
  Object.assign(appState, fresh);
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch (e) {}
  saveState();
  notifyStateChange('reset');
  showToast('Đã đặt lại toàn bộ tiến độ học tập.', 'info');
}
