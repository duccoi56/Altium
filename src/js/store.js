import { scheduleFsrsCard, computeFsrsSummary } from './engine/fsrs_engine.js';
import { idbGet, idbSet, idbDelete } from './storage_db.js';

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
  'TVS': 'Diode bảo vệ tĩnh điện ESD phản ứng cực nhanh (< 1 ns), xả xung hàng nghìn Volt từ tay người xuống GND trước khi đánh vào IC.',
  'PWM': 'Pulse Width Modulation — Điều rộng xung: bật/tắt cực nhanh nguồn DC để điều chỉnh công suất/độ sáng/tốc độ động cơ mà ít tỏa nhiệt.',
  'Duty Cycle': 'Tỉ lệ phần trăm thời gian tín hiệu PWM ở mức cao (ON) trong một chu kỳ. Duty 50% trên nguồn 12V cho áp trung bình 6V.',
  'Creepage': 'Khoảng cách ngắn nhất chạy men theo bề mặt bo mạch FR-4 giữa hai vùng điện áp cao (vd 220V AC và 3.3V). Cần ≥ 3–6 mm hoặc khoét rãnh cách ly.',
  'Clearance': 'Khoảng cách ngắn nhất đi thẳng qua không khí giữa hai vật dẫn mang điện áp khác nhau.',
  'Optocoupler': 'IC cách ly quang truyền tín hiệu bằng LED hồng ngoại và transistor quang bên trong vỏ kín, cách ly an toàn hàng nghìn Volt giữa 2 vùng mạch.',
  'Level Shifter': 'Mạch dịch mức điện áp logic (vd giữa MCU 3.3V và cảm biến 5V) giúp hai bên hiểu nhau mà không cháy chân IC.',
  'Loading Effect': 'Hiện tượng sụt sai số điện áp khi tải có trở kháng quá nhỏ mắc vào cầu phân áp có trở kháng nguồn R_th quá lớn.',
  'Bode Plot': 'Đồ thị biểu diễn độ lợi (dB) và độ lệch pha (°) của mạch theo tần số (trục log). Dùng để xem mạch lọc cắt nhiễu ở tần số nào.',
  'Phase Margin': 'Dự trữ pha (°) cho biết độ ổn định của vòng hồi tiếp Op-Amp hoặc nguồn xung. Nếu Phase Margin tụt gần 0°, mạch sẽ tự kích dao động!',
  'RS-485': 'Chuẩn truyền thông vi sai 2 dây công nghiệp (A/B) kéo xa tới 1200 m, chịu dải Common-Mode −7V..+12V và cần trở đầu cuối 120 Ω ở 2 đầu cáp.',
  'CAN Bus': 'Chuẩn truyền thông vi sai bền nhiễu trong ô tô & nhà máy, tự phân xử xung đột bằng bit Dominant (0) áp đảo Recessive (1), cần trở đầu cuối 120 Ω.',
  'Dead-Time': 'Khoảng thời gian nghỉ ngắn (200–500 ns) giữa lúc tắt MOSFET trên và bật MOSFET dưới trong Cầu H, ngăn chập xuyên nguồn (Shoot-Through).',
  'Bootstrap': 'Mạch tụ + diode trong IC Gate Driver giúp "đội" điện áp Gate lên cao hơn điện áp nguồn V_bus (+10V) để mở bão hòa N-MOSFET nhánh trên.',
  'Worst-Case': 'Phân tích Trường hợp Xấu nhất: tính giá trị mạch khi mọi sai số linh kiện (±1%/±5% trở, ±1% V_ref, trôi nhiệt) cộng dồn cùng chiều bất lợi nhất.',
  'Antenna Keepout': 'Vùng cấm phủ đồng, đi dây và đặt linh kiện trên TẤT CẢ các lớp PCB ngay dưới bụng anten PCB 2.4 GHz để sóng không bị chập từ trường.',
  'Pi-Matching': 'Mạng 3 linh kiện (C1–L1–C2 gói 0402) đặt trên đường RF 50 Ω giúp cân chỉnh phối hợp trở kháng (S11 < −10 dB) bằng VNA khi lắp vào vỏ thật.',
  'Common-Mode Choke': 'Cuộn chặn nhiễu đồng pha đặt sát cổng cáp USB/nguồn: cho tín hiệu vi sai đi qua mượt nhưng tạo trở kháng lớn chặn dòng nhiễu EMI chạy cùng chiều.',
  'Ferrite Bead': 'Hạt lọc nhiễu cao tần biến nhiễu MHz thành nhiệt. Luôn chọn dòng định mức I_rated ≥ 2× dòng đỉnh để tránh bão hòa lõi từ DC!',
  'Power Sequencing': 'Kỹ thuật bật các tầng nguồn (1.2V → 1.8V → 3.3V) đúng thứ tự quy định (dùng PGOOD → EN) để tránh dòng khóa chốt Latch-up làm hỏng SoC/FPGA.',
  'Inrush Current': 'Xung dòng nạp tức thời cực lớn (I = C·dV/dt) khi cắm nguồn vào tụ trống. Chuẩn USB giới hạn tụ trực tiếp sau VBUS ≤ 10 µF (hoặc phải dùng Soft-Start).',
  'LTspice': 'Phần mềm mô phỏng SPICE miễn phí chuẩn kỹ sư để chạy .tran (thời gian), .ac (Bode/Phase Margin) và .step (Worst-Case) trước khi đặt mạch thật.'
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
    focusMode: true,
    masteryMode: false,      // V6-V11: Optional strict track unlock discipline
    completedSteps: {},
    solvedStageChecks: {},
    completedCapstones: {},
    completedBenchLabs: {},
    solvedDesignChallenges: {}, // V5-V11: 10 Physics-graded design challenges
    prefabChecks: {},           // V5-V11: Real-world Pre-Fab Sign-off checklist
    labDrafts: {},              // V5-V11: Auto-saved PCB Lab drawings per level
    completedMissions: {},
    completedLabLevels: {},
    solvedPcbBugs: {},
    solvedSchMissions: {},
    solvedSchBugs: {},
    solvedPostMortems: {},
    solvedDebugCases: {},
    masteredFlashcards: {},
    drillStreak: 0,
    drillBest: 0,
    drillTotal: 0,
    drillCorrect: 0,
    quizBest: 0,
    quizAxisScores: {},
    missedQuestions: {},
    srsCards: {},            // V6-V11: Leitner Spaced Repetition { [qId]: { box, nextReview, lapses } }
    capstoneFlowSteps: {},
    dailyRoutineDone: {},
    studyStreakDays: 1,
    lastActiveDate: null,
    theme: 'dark',
    soundEnabled: true,
    edaMode: 'both'
  };
}

export const appState = createDefaultState();

export const progressMeta = {
  stages: [],
  capstones: [],
  benchLabsCount: 6,
  designChallengesCount: 10,
  schMissionsCount: 18,
  schBugsCount: 8,
  labMissionsCount: 5,
  labLevelsCount: 6,
  pcbBugsCount: 5,
  postMortemsCount: 6,
  debugCasesCount: 5,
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

function touchStudyStreak() {
  const today = new Date().toISOString().slice(0, 10);
  if (!appState.lastActiveDate) {
    appState.lastActiveDate = today;
    appState.studyStreakDays = 1;
    return;
  }
  if (appState.lastActiveDate === today) return;
  const prevMs = Date.parse(appState.lastActiveDate);
  const nowMs = Date.parse(today);
  const diffDays = Math.round((nowMs - prevMs) / 86400000);
  if (diffDays === 1) appState.studyStreakDays = (appState.studyStreakDays || 1) + 1;
  else if (diffDays > 1) appState.studyStreakDays = 1;
  appState.lastActiveDate = today;
}

export function detectSystemTheme() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch { /* ignore */ }
  return 'dark';
}

let localMutationVersion = 0;

export async function hydrateFromIndexedDB(onHydrated) {
  try {
    const hasLocal = typeof localStorage !== 'undefined' && (localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY));
    if (hasLocal) return false;
    const startVersion = localMutationVersion;
    const saved = await idbGet(STORAGE_KEY);
    const hasLocalAfter = typeof localStorage !== 'undefined' && (localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY));
    if (hasLocalAfter || localMutationVersion !== startVersion) return false;
    if (saved && typeof saved === 'object') {
      Object.assign(appState, createDefaultState(), saved);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch { /* ignore */ }
      notifyStateChange();
      onHydrated?.();
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

export function loadState() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      Object.assign(appState, createDefaultState(), parsed);
      touchStudyStreak();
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
      touchStudyStreak();
      saveState();
      return;
    }
  } catch (e) { /* Sandbox safe */ }
  touchStudyStreak();
}

function buildPersistPayload() {
  return {
    schemaVersion: 9,
    exportedAt: new Date().toISOString(),
    activeTrackId: appState.activeTrackId,
    activeStageId: appState.activeStageId,
    onboardingDone: appState.onboardingDone,
    userLevel: appState.userLevel,
    focusMode: appState.focusMode,
    masteryMode: appState.masteryMode,
    completedSteps: appState.completedSteps,
    solvedStageChecks: appState.solvedStageChecks,
    completedCapstones: appState.completedCapstones,
    completedBenchLabs: appState.completedBenchLabs,
    solvedDesignChallenges: appState.solvedDesignChallenges,
    prefabChecks: appState.prefabChecks,
    labDrafts: appState.labDrafts,
    completedMissions: appState.completedMissions,
    completedLabLevels: appState.completedLabLevels,
    solvedPcbBugs: appState.solvedPcbBugs,
    solvedSchMissions: appState.solvedSchMissions,
    solvedSchBugs: appState.solvedSchBugs,
    drillBest: appState.drillBest,
    quizBest: appState.quizBest,
    quizAxisScores: appState.quizAxisScores,
    missedQuestions: appState.missedQuestions,
    srsCards: appState.srsCards,
    solvedPostMortems: appState.solvedPostMortems,
    solvedDebugCases: appState.solvedDebugCases,
    masteredFlashcards: appState.masteredFlashcards,
    capstoneFlowSteps: appState.capstoneFlowSteps,
    dailyRoutineDone: appState.dailyRoutineDone,
    studyStreakDays: appState.studyStreakDays,
    lastActiveDate: appState.lastActiveDate,
    activeView: appState.activeView,
    drillStreak: appState.drillStreak,
    drillTotal: appState.drillTotal,
    drillCorrect: appState.drillCorrect,
    theme: appState.theme,
    soundEnabled: appState.soundEnabled,
    edaMode: appState.edaMode
  };
}

export function saveState() {
  localMutationVersion += 1;
  touchStudyStreak();
  const payload = buildPersistPayload();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) { /* Sandbox safe */ }
  try {
    idbSet(STORAGE_KEY, payload).catch(() => {});
  } catch (e) { /* Sandbox safe */ }
  updateGlobalProgress();
  notifyStateChange('save');
}

export function exportProgressJson() {
  return JSON.stringify(buildPersistPayload(), null, 2);
}

function sanitizePlainObject(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || depth > 5) return {};
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = sanitizePlainObject(v, depth + 1);
    else if (Array.isArray(v)) out[k] = v.slice(0, 500);
    else if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null) out[k] = v;
  }
  return out;
}

const VALID_VIEWS = new Set(['curriculum', 'schematic', 'lab', 'calculators', 'shortcuts', 'quiz']);
const VALID_THEMES = new Set(['dark', 'light']);
const VALID_EDA_MODES = new Set(['both', 'altium', 'kicad']);
const VALID_USER_LEVELS = new Set(['zero', 'beginner', 'junior', 'mid', 'intermediate', 'advanced']);

export function importProgressJson(rawJson) {
  try {
    const parsed = JSON.parse(String(rawJson || ''));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Định dạng JSON không hợp lệ.' };
    }
    const clean = createDefaultState();
    const allowedKeys = Object.keys(clean);
    const sv = parsed.schemaVersion;
    const hasValidSchema = Number.isInteger(sv) && sv >= 1 && sv <= 9;
    const hasKnownKey = allowedKeys.some(k => Object.prototype.hasOwnProperty.call(parsed, k));
    if (!hasValidSchema && !hasKnownKey) {
      return { ok: false, error: 'Tệp JSON không phải bản sao lưu hợp lệ của AltiumLab — hủy khôi phục để bảo vệ tiến độ hiện tại.' };
    }
    for (const k of allowedKeys) {
      const val = parsed[k];
      if (val === undefined) continue;
      if (k === 'activeView' && !VALID_VIEWS.has(val)) continue;
      if (k === 'theme' && !VALID_THEMES.has(val)) continue;
      if (k === 'edaMode' && !VALID_EDA_MODES.has(val)) continue;
      if (k === 'userLevel' && val !== null && !VALID_USER_LEVELS.has(val)) continue;
      const def = clean[k];
      if (def === null) {
        if (val === null || typeof val === 'string') clean[k] = val;
      } else if (typeof def === 'boolean') {
        if (typeof val === 'boolean') clean[k] = val;
      } else if (typeof def === 'number') {
        if (typeof val === 'number' && Number.isFinite(val)) clean[k] = val;
      } else if (typeof def === 'string') {
        if (typeof val === 'string') clean[k] = val;
      } else if (typeof def === 'object' && !Array.isArray(def)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) clean[k] = sanitizePlainObject(val);
      }
    }
    Object.assign(appState, clean);
    saveState();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Không thể đọc tệp JSON sao lưu — hãy kiểm tra đúng tệp xuất từ AltiumLab.' };
  }
}

export function computeGlobalStats() {
  const totalSteps = progressMeta.stages.reduce((a, s) => a + (s.steps?.length || 0), 0) || 90;
  const totalStages = progressMeta.stages.length || 30;
  const totalCapChecks = progressMeta.capstones.reduce((a, c) => a + (c.checklist?.length || 0), 0) || 20;

  const doneSteps = Object.values(appState.completedSteps || {}).filter(Boolean).length;
  const doneChecks = Object.values(appState.solvedStageChecks || {}).filter(Boolean).length;
  const doneCaps = Object.values(appState.completedCapstones || {}).filter(Boolean).length;
  const doneBench = Object.values(appState.completedBenchLabs || {}).filter(Boolean).length;
  const doneDesign = Object.values(appState.solvedDesignChallenges || {}).filter(Boolean).length;
  const doneSchMissions = Object.values(appState.solvedSchMissions || {}).filter(Boolean).length;
  const doneSchBugs = Object.values(appState.solvedSchBugs || {}).filter(Boolean).length;
  const doneLabMissions = Object.values(appState.completedMissions || {}).filter(Boolean).length;
  const doneLabLevels = Object.keys(appState.completedLabLevels || {}).length;
  const donePcbBugs = Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length;
  const donePostMortems = Object.values(appState.solvedPostMortems || {}).filter(Boolean).length;
  const totalPostMortems = progressMeta.postMortemsCount || 6;
  const doneDebugCases = Object.values(appState.solvedDebugCases || {}).filter(Boolean).length;
  const doneFlashcards = Object.values(appState.masteredFlashcards || {}).filter(Boolean).length;
  const totalDebugCases = progressMeta.debugCasesCount || 5;

  const totalItems = totalSteps + totalStages + totalCapChecks + progressMeta.benchLabsCount +
    progressMeta.designChallengesCount + progressMeta.schMissionsCount + progressMeta.schBugsCount +
    progressMeta.labMissionsCount + progressMeta.labLevelsCount + progressMeta.pcbBugsCount + totalPostMortems + totalDebugCases;

  const doneItems = doneSteps + doneChecks + doneCaps + doneBench + doneDesign +
    doneSchMissions + doneSchBugs + doneLabMissions + doneLabLevels + donePcbBugs + donePostMortems + doneDebugCases;

  const pct = Math.min(100, Math.round((doneItems / Math.max(1, totalItems)) * 100));
  const xp = doneSteps * 15 + doneChecks * 30 + doneCaps * 25 + doneBench * 30 + doneDesign * 40 +
    doneSchMissions * 25 + doneSchBugs * 45 +
    doneLabMissions * 30 + doneLabLevels * 60 + donePcbBugs * 45 + donePostMortems * 25 + doneDebugCases * 40 + doneFlashcards * 10 +
    (appState.drillBest || 0) * 10 + (appState.quizBest || 0) * 20;

  let rankTitle = 'Khởi đầu từ Zero';
  if (xp >= 3500) rankTitle = 'Kỹ sư Phần cứng Thành thạo (Senior)';
  else if (xp >= 1800) rankTitle = 'Kỹ sư Thiết kế Mạch (Mid-level)';
  else if (xp >= 800) rankTitle = 'Kỹ sư PCB Sơ cấp (Junior)';
  else if (xp >= 200) rankTitle = 'Thực tập sinh Điện tử';

  return {
    pct,
    xp,
    rankTitle,
    doneItems,
    totalItems,
    doneSteps,
    totalSteps,
    doneChecks,
    totalStages,
    doneCapstones: doneCaps,
    totalCapstones: totalCapChecks,
    doneBench,
    doneDesignChallenges: doneDesign,
    totalDesignChallenges: progressMeta.designChallengesCount,
    doneLabLevels,
    totalLabLevels: progressMeta.labLevelsCount,
    doneSchBugs,
    totalSchBugs: progressMeta.schBugsCount,
    donePcbBugs,
    totalPcbBugs: progressMeta.pcbBugsCount,
    donePostMortems,
    totalPostMortems,
    doneDebugCases,
    totalDebugCases,
    doneFlashcards,
    quizBest: appState.quizBest || 0
  };
}

export function updateGlobalProgress() {
  if (typeof document === 'undefined') return;
  const { pct, xp } = computeGlobalStats();
  const txt = document.getElementById('header-progress-text');
  const bar = document.getElementById('header-progress-bar');
  if (txt) txt.textContent = `${pct}% • ${xp} XP`;
  if (bar) bar.style.width = `${pct}%`;
}

export function computeSkillRadar() {
  const axes = [
    { id: 'basics', label: 'Điện tử nền tảng', track: 'track-0', stageIds: ['stage-0a', 'stage-0b', 'stage-0c', 'stage-0d', 'stage-1', 'stage-1b', 'stage-2', 'stage-3'] },
    { id: 'schematic_ds', label: 'Đọc mạch & Datasheet', track: 'track-1', stageIds: ['stage-4', 'stage-6'] },
    { id: 'pcb_2l', label: 'Altium & PCB 2 lớp', track: 'track-2', stageIds: ['stage-5', 'stage-7', 'stage-8', 'stage-9'] },
    { id: 'analog_power', label: 'Analog, Buck & Pin', track: 'track-3', stageIds: ['stage-10', 'stage-11', 'stage-12', 'stage-12b', 'stage-12c', 'stage-14b'] },
    { id: 'bringup_debug', label: 'Bring-up & Debug', track: 'track-3', stageIds: ['stage-13', 'stage-14'] },
    { id: 'si_pi_4l', label: 'SI/PI, RF & Hệ thống', track: 'track-4', stageIds: ['stage-15', 'stage-16', 'stage-16b', 'stage-17', 'stage-17b', 'stage-18', 'stage-19', 'stage-19b'] }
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
    maxPts += 40;
    if (qStat && qStat.total > 0) {
      earned += Math.round((qStat.ok / qStat.total) * 40);
    }

    if (ax.id === 'schematic_ds') {
      maxPts += 40;
      earned += Math.min(40, Object.values(appState.solvedSchBugs || {}).filter(Boolean).length * 8 + Object.values(appState.solvedSchMissions || {}).filter(Boolean).length * 4);
    }
    if (ax.id === 'pcb_2l') {
      maxPts += 40;
      earned += Math.min(40, Object.values(appState.completedMissions || {}).filter(Boolean).length * 6 + ((appState.completedLabLevels?.['lvl-1'] || 0) >= 80 ? 15 : 0) + ((appState.completedLabLevels?.['lvl-2'] || 0) >= 75 ? 10 : 0));
    }
    if (ax.id === 'analog_power') {
      maxPts += 40;
      const dDone = Object.values(appState.solvedDesignChallenges || {}).filter(Boolean).length;
      earned += ((appState.completedLabLevels?.['lvl-3'] || 0) >= 75 ? 20 : 0) + Math.min(20, dDone * 3);
    }
    if (ax.id === 'si_pi_4l') {
      maxPts += 45;
      earned += ((appState.completedLabLevels?.['lvl-4'] || 0) >= 75 ? 18 : 0) + ((appState.completedLabLevels?.['lvl-5'] || 0) >= 75 ? 12 : 0) + Math.min(15, Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length * 5);
    }
    if (ax.id === 'bringup_debug') {
      maxPts += 30;
      earned += Math.min(30, Object.values(appState.solvedSchBugs || {}).filter(Boolean).length * 4 + Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length * 4 + Object.values(appState.completedBenchLabs || {}).filter(Boolean).length * 4 + Object.values(appState.solvedDebugCases || {}).filter(Boolean).length * 5 + Object.values(appState.solvedPostMortems || {}).filter(Boolean).length * 4);
    }

    const pct = maxPts > 0 ? Math.min(100, Math.round((earned / maxPts) * 100)) : 0;
    return { ...ax, pct };
  });
}

export function recordQuestionOutcome(qId, axis, isCorrect, now = Date.now()) {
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

  // v15.1: Real FSRS Adaptive Spaced Repetition update (stability, difficulty, retrievability)
  if (!appState.srsCards) appState.srsCards = {};
  const prevCard = appState.srsCards[qId] || null;
  appState.srsCards[qId] = scheduleFsrsCard(prevCard, isCorrect ? 3 : 1, now);
  saveState();
}

export function getSrsDueIds(now = Date.now()) {
  const cards = appState.srsCards || {};
  const missed = appState.missedQuestions || {};
  const dueSet = new Set();
  for (const [id, c] of Object.entries(cards)) {
    if (c && (c.box <= 1 || (c.nextReview || 0) <= now)) dueSet.add(id);
  }
  for (const id of Object.keys(missed)) dueSet.add(id);
  return Array.from(dueSet);
}

// V11: Optional Track Mastery Gate with Practical Milestone verification
export function getTrackMasteryStatus(trackId, allStages = progressMeta.stages) {
  const order = ['track-0', 'track-1', 'track-2', 'track-3', 'track-4'];
  const idx = order.indexOf(trackId);
  if (!appState.masteryMode || idx <= 0) return { unlocked: true, prevPct: 100, prevTrackId: null, milestoneHint: '' };
  const prevTrackId = order[idx - 1];
  const prevStages = (allStages || []).filter(s => s.trackId === prevTrackId);
  if (!prevStages.length) return { unlocked: true, prevPct: 100, prevTrackId, milestoneHint: '' };
  const solvedChecks = prevStages.filter(s => appState.solvedStageChecks?.[s.id]).length;
  const totalSteps = prevStages.reduce((a, s) => a + (s.steps?.length || 0) + 1, 0);
  const doneSteps = prevStages.reduce((a, s) => a + (s.steps || []).filter(st => appState.completedSteps?.[st.id]).length + (appState.solvedStageChecks?.[s.id] ? 1 : 0), 0);
  const prevPct = Math.round((doneSteps / Math.max(1, totalSteps)) * 100);
  const checkPct = Math.round((solvedChecks / Math.max(1, prevStages.length)) * 100);

  // Practical Milestone hints per track
  let milestoneOk = true;
  let milestoneHint = '';
  if (prevTrackId === 'track-2') {
    milestoneOk = (appState.completedLabLevels?.['lvl-1'] || 0) >= 70 || Object.values(appState.solvedSchBugs || {}).filter(Boolean).length >= 2;
    milestoneHint = ' + hoàn thành Lab PCB Bài 1 (≥70đ) hoặc ≥2 bài Săn lỗi Sơ đồ';
  } else if (prevTrackId === 'track-3') {
    milestoneOk = Object.values(appState.solvedDesignChallenges || {}).filter(Boolean).length >= 2;
    milestoneHint = ' + vượt qua ≥2 Thử thách Thiết kế Tự chấm';
  }
  const unlocked = (prevPct >= 60 || checkPct >= 60) && milestoneOk;
  return { unlocked, prevPct, checkPct, prevTrackId, milestoneOk, milestoneHint };
}

export function showToast(msg, type = 'info') {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('toast-container');
  if (!container) return;
  while (container.children.length >= 2) {
    container.firstElementChild?.remove();
  }
  const div = document.createElement('div');
  const clsMap = { success: 'toast-success', warn: 'toast-warn', error: 'toast-error', info: 'toast-info' };
  div.className = `toast-enter toast-item cursor-pointer ${clsMap[type] || clsMap.info}`;
  div.title = 'Nhấp để đóng thông báo';
  div.textContent = msg;
  div.addEventListener('click', () => div.remove());
  container.appendChild(div);
  setTimeout(() => {
    if (!div.isConnected) return;
    div.style.opacity = '0';
    div.style.transform = 'translateY(-6px)';
    div.style.transition = 'all 0.22s';
    setTimeout(() => div.remove(), 240);
  }, 2800);
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') { appState.theme = theme; return; }
  const isLight = theme === 'light';
  const root = document.documentElement;
  root.classList.toggle('light', isLight);
  root.classList.toggle('dark', !isLight);
  appState.theme = isLight ? 'light' : 'dark';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f4f5f7' : '#0b0f17');

  const label = document.getElementById('theme-toggle-label');
  const icon = document.getElementById('theme-toggle-icon');
  if (label) label.textContent = isLight ? 'Tối' : 'Sáng';
  if (icon) icon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');

  const qsVal = document.getElementById('qs-theme-val');
  const qsIcon = document.getElementById('qs-theme-icon');
  const qsBtn = document.getElementById('qs-theme-btn');
  if (qsVal) qsVal.textContent = isLight ? 'Chế độ Sáng' : 'Chế độ Tối';
  if (qsIcon) qsIcon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');
  if (qsBtn) qsBtn.setAttribute('aria-pressed', String(isLight));

  if ((icon || qsIcon) && window.lucide) window.lucide.createIcons();
}

let viewChangeCallback = null;
export function setViewChangeCallback(fn) { viewChangeCallback = fn; }

export function switchView(viewName, subAction = null) {
  const tc = document.getElementById('toast-container'); if (tc) tc.innerHTML = '';
  appState.activeView = viewName;
  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
  document.querySelectorAll('.tab-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  saveState();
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
    idbDelete(STORAGE_KEY).catch(() => {});
  } catch (e) {}
  saveState();
  notifyStateChange('reset');
  showToast('Đã đặt lại toàn bộ tiến độ học tập.', 'info');
}

export { computeFsrsSummary };
