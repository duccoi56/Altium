// View 6: Competency Assessment (6-Axis SVG Skill Radar, 150 Tiered Questions & FSRS Smart Review Queue)

import { QUIZ_AXES, QUIZ_QUESTIONS } from '../data/quiz_bank.js';
import { GLOSSARY_TERMS } from '../data/theory.js';
import { DEBUG_BENCH_CASES } from '../data/debug_simulator.js';
import { buildDailyMicroDrill, computeFsrsSummary } from '../engine/fsrs_engine.js';
import {
  appState,
  saveState,
  showToast,
  switchView,
  computeSkillRadar,
  computeGlobalStats,
  recordQuestionOutcome,
  getSrsDueIds,
  escapeHtml
} from '../store.js';

let activeAxis = 'all';
let activeTrackFilter = 'all';
let smartReviewMode = false;
let assessmentMode = 'standard';
let mobileQuizTab = 'exam'; // 'exam' | 'flashcard' | 'radar'
let flashcardIdx = 0;
let flashcardFlipped = false;
let flashcardReviewQueue = [];

export function pauseInterviewTimer() {
  if (interviewTimerId) {
    clearInterval(interviewTimerId);
    interviewTimerId = null;
  }
}
let desktopFlashcardMode = false; // 'standard' | 'micro' | 'interview'
let desktopDebugMode = false;
let activeDebugIdx = 0;
const debugProbedMap = {};
const debugPickedMap = {};
const debugShuffledMap = {};

function getShuffledDebugCase(rawCase) {
  if (!rawCase) return null;
  if (!debugShuffledMap[rawCase.id]) {
    debugShuffledMap[rawCase.id] = shuffleQuestionOptions(rawCase);
  }
  return debugShuffledMap[rawCase.id];
}
let interviewRemainingSec = 900;
let interviewTimerId = null;

let sessionPool = [];
let currentIdx = 0;
let sessionScore = 0;
let answeredCurrent = false;
let sessionMissed = [];
let sessionFinished = false;


export function shuffleQuestionOptions(q, rng = Math.random) {
  const opts = Array.isArray(q.options) ? q.options.slice() : [];
  const tagged = opts.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return {
    ...q,
    options: tagged.map(t => t.text),
    answer: tagged.findIndex(t => t.isCorrect)
  };
}

export function handleAssessmentSubAction(sub) {
  if (sub === 'mode:flashcards') {
    mobileQuizTab = 'flashcard';
    desktopFlashcardMode = true;
    desktopDebugMode = false;
    renderAssessmentView();
  } else if (sub === 'mode:debug') {
    mobileQuizTab = 'debug';
    desktopDebugMode = true;
    desktopFlashcardMode = false;
    renderAssessmentView();
  }
}

export function initAssessmentView() {
  buildSession(false);
  renderAssessmentView();
}

export function resetAssessmentSession() {
  activeAxis = 'all';
  activeTrackFilter = 'all';
  smartReviewMode = false;
  assessmentMode = 'standard';
  clearInterval(interviewTimerId);
  interviewTimerId = null;
  buildSession(false);
  renderAssessmentView();
}

function fisherYatesShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildSession(shuffle = false) {
  let pool = QUIZ_QUESTIONS.slice();
  clearInterval(interviewTimerId);
  interviewTimerId = null;
  if (assessmentMode === 'micro') {
    sessionPool = buildDailyMicroDrill(QUIZ_QUESTIONS, appState.srsCards, 5);
  } else if (assessmentMode === 'interview') {
    fisherYatesShuffle(pool);
    sessionPool = pool.slice(0, 15);
    interviewRemainingSec = 900;
    interviewTimerId = setInterval(() => {
      interviewRemainingSec = Math.max(0, interviewRemainingSec - 1);
      const tEl = document.getElementById('interview-timer-readout');
      if (tEl) {
        const m = String(Math.floor(interviewRemainingSec / 60)).padStart(2, '0');
        const s = String(interviewRemainingSec % 60).padStart(2, '0');
        tEl.textContent = `${m}:${s}`;
      }
      if (interviewRemainingSec <= 0) {
        clearInterval(interviewTimerId);
        interviewTimerId = null;
        sessionFinished = true;
        renderAssessmentView();
      }
    }, 1000);
  } else if (smartReviewMode) {
    const dueIds = getSrsDueIds();
    pool = pool.filter(q => dueIds.includes(q.id));
    if (shuffle) fisherYatesShuffle(pool);
    sessionPool = pool;
  } else {
    if (activeTrackFilter !== 'all') pool = pool.filter(q => q.track === activeTrackFilter);
    if (activeAxis !== 'all') pool = pool.filter(q => q.axis === activeAxis);
    if (shuffle) fisherYatesShuffle(pool);
    sessionPool = pool.slice(0, 12);
  }
  sessionPool = sessionPool.map(q => shuffleQuestionOptions(q));
  currentIdx = 0;
  sessionScore = 0;
  answeredCurrent = false;
  sessionMissed = [];
  sessionFinished = false;
}

function renderRadarSvg(axesData) {
  const cx = 165, cy = 132, R = 78;
  const n = axesData.length;
  const ptAt = (i, frac) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return { x: cx + Math.cos(ang) * R * frac, y: cy + Math.sin(ang) * R * frac };
  };

  const rings = [0.25, 0.5, 0.75, 1.0].map(f => {
    const pts = axesData.map((_, i) => { const p = ptAt(i, f); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
    return `<polygon class="radar-ring" points="${pts}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1" />`;
  }).join('');

  const spokes = axesData.map((_, i) => {
    const p = ptAt(i, 1);
    return `<line class="radar-ring" x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="rgba(148,163,184,0.22)" stroke-width="1" />`;
  }).join('');

  const dataPts = axesData.map((a, i) => {
    const p = ptAt(i, Math.max(0.08, a.pct / 100));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  const labels = axesData.map((a, i) => {
    const p = ptAt(i, 1.22);
    const anchor = Math.abs(p.x - cx) < 12 ? 'middle' : p.x > cx ? 'start' : 'end';
    const shortById = {
      basics: 'Nền tảng',
      schematic_ds: 'Sơ đồ/DS',
      pcb_2l: 'PCB 2 lớp',
      analog_power: 'Analog/Pin',
      bringup_debug: 'Bring-up',
      si_pi_4l: 'SI/PI & RF'
    };
    const shortMap = {
      'Điện tử nền tảng': 'Nền tảng',
      'Đọc mạch & Datasheet': 'Sơ đồ/DS',
      'Altium & PCB 2 lớp': 'PCB 2 lớp',
      'Analog, Buck & Pin': 'Analog/Pin',
      'Bring-up & Debug': 'Bring-up',
      'SI/PI, RF & Hệ thống': 'SI/PI & RF'
    };
    const shortName = (shortById[a.id] || shortMap[a.label] || a.label.split(' ').slice(0, 2).join(' ')).replace(/[,&]+$/, '').trim();
    return `<text class="radar-lbl" x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="${anchor}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#cbd5e1">${escapeHtml(shortName)} ${a.pct}%</text>`;
  }).join('');

  return `
    <svg viewBox="0 0 330 264" class="w-full max-w-[310px] mx-auto h-auto select-none"> ${rings}
      ${spokes}
      <polygon points="${dataPts}" fill="rgba(56,189,248,0.25)" stroke="#0284c7" stroke-width="2.2" /> ${axesData.map((a, i) => {
        const p = ptAt(i, Math.max(0.08, a.pct / 100));
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#f59e0b" />`;
      }).join('')}
      ${labels}
    </svg> `;
}

export function renderAssessmentView() {
  const sec = document.getElementById('view-quiz');
  if (!sec) return;

  const radar = computeSkillRadar();
  const stats = computeGlobalStats();
  const weakest = radar.slice().sort((a, b) => a.pct - b.pct)[0];
  const srsDueIds = getSrsDueIds();
  const fsrsSum = computeFsrsSummary(appState.srsCards);
  const srsMasteredCount = fsrsSum.masteredCount;
  const timerM = String(Math.floor(interviewRemainingSec / 60)).padStart(2, '0');
  const timerS = String(interviewRemainingSec % 60).padStart(2, '0');

  sec.innerHTML = `
    <!-- Mobile Segmented Switch: Phòng thi | Debug (5) | Thẻ (70) | Radar -->
    <div id="quiz-mobile-switch" class="lg:hidden grid grid-cols-4 gap-1 p-1 rounded-xl bg-cad-panel border border-cad-border text-[11px] font-bold">
      <button type="button" data-quiz-mob-tab="exam" class="quiz-mob-tab-btn min-h-[40px] px-1.5 py-2 rounded-lg transition flex items-center justify-center gap-1 ${mobileQuizTab === 'exam' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}">
        <i data-lucide="file-check-2" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">Thi</span>
      </button>
      <button type="button" data-quiz-mob-tab="debug" class="quiz-mob-tab-btn min-h-[40px] px-1.5 py-2 rounded-lg transition flex items-center justify-center gap-1 ${mobileQuizTab === 'debug' ? 'bg-rose-500 text-white shadow' : 'text-slate-300 hover:text-white'}">
        <i data-lucide="wrench" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">Debug (${DEBUG_BENCH_CASES.length})</span>
      </button>
      <button type="button" data-quiz-mob-tab="flashcard" class="quiz-mob-tab-btn min-h-[40px] px-1.5 py-2 rounded-lg transition flex items-center justify-center gap-1 ${mobileQuizTab === 'flashcard' ? 'bg-teal-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}">
        <i data-lucide="layers" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">Thẻ</span>
      </button>
      <button type="button" data-quiz-mob-tab="radar" class="quiz-mob-tab-btn min-h-[40px] px-1.5 py-2 rounded-lg transition flex items-center justify-center gap-1 ${mobileQuizTab === 'radar' ? 'bg-sky-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'}">
        <i data-lucide="radar" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">Radar</span>
      </button>
    </div>

    <div class="rounded-xl border border-cad-border bg-cad-panel p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 text-xs"> <div class="space-y-0.5"> <div class="font-mono uppercase text-[10px] text-sky-400 tabular-nums">FSRS • Nhớ ${fsrsSum.avgRetentionPct}% • ${fsrsSum.masteredCount} vững • ${fsrsSum.dueCount} đến hạn</div> <div class="hidden sm:block font-bold text-white text-sm">Luyện nhanh 5 phút mỗi ngày &amp; Phỏng vấn Kỹ sư Phần cứng (Mock Interview)</div> </div> <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto"> <button type="button" id="btn-start-micro-drill" class="min-h-[40px] px-2.5 sm:px-3 py-2 rounded-xl font-bold transition text-center ${assessmentMode === 'micro' ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-500/15 border border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/25'}">Micro-Drill (5 câu)</button> <button type="button" id="btn-start-mock-interview" class="min-h-[40px] px-2.5 sm:px-3 py-2 rounded-xl font-bold transition text-center ${assessmentMode === 'interview' ? 'bg-purple-500 text-white' : 'bg-purple-500/15 border border-cad-border text-purple-300 hover:bg-purple-500/25'}">Mock Interview (15p)</button> <button type="button" id="btn-toggle-flashcards" class="hidden lg:inline-flex min-h-[40px] px-3 py-2 rounded-xl font-bold transition items-center gap-1.5 ${desktopFlashcardMode ? 'bg-teal-500 text-slate-950' : 'bg-teal-500/15 border border-teal-500/45 text-teal-300 hover:bg-teal-500/25'}"><i data-lucide="layers" class="w-3.5 h-3.5"></i><span>Thẻ ghi nhớ (${GLOSSARY_TERMS.length})</span></button> <button type="button" id="btn-toggle-debug-sim" class="hidden lg:inline-flex min-h-[40px] px-3 py-2 rounded-xl font-bold transition items-center gap-1.5 ${desktopDebugMode ? 'bg-rose-500 text-white' : 'bg-rose-500/15 border border-rose-500/45 text-rose-300 hover:bg-rose-500/25'}"><i data-lucide="wrench" class="w-3.5 h-3.5"></i><span>Phỏng vấn Debug (${DEBUG_BENCH_CASES.length})</span></button> ${assessmentMode === 'interview' ? `<span id="interview-timer-readout" class="col-span-2 sm:col-span-1 text-center px-2.5 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/50 text-rose-300 font-mono font-bold tabular-nums">${timerM}:${timerS}</span>` : ''}
      </div> </div> <!-- Skill Radar & Mastery Overview --> <div id="quiz-radar-panel" class="${mobileQuizTab === 'radar' ? 'grid' : 'hidden'} lg:grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 flex flex-col justify-between gap-3"> <div> <span class="text-[11px] font-mono uppercase tracking-wider text-sky-400">Hồ sơ Năng lực Kỹ sư (${radar.length} Trục)</span> <h2 class="text-lg font-bold text-white mt-0.5">${escapeHtml(stats.rankTitle)}</h2> </div> ${renderRadarSvg(radar)}
        <div class="p-3 rounded-xl bg-cad-bg border border-cad-border text-xs flex items-center justify-between gap-2"> <div> <div class="text-slate-400">Trục cần ưu tiên rèn thêm:</div> <strong class="text-amber-300">${escapeHtml(weakest.label)} (${weakest.pct}%)</strong> </div> <button type="button" id="btn-boost-weakest" data-weak-track="${weakest.track}" class="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shrink-0">Học ngay</button> </div> </div> <!-- 6-Axis Breakdown + Assessment Controls --> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 flex flex-col justify-between gap-4"> <div class="space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <h3 class="text-base font-bold text-white">Chi tiết ${radar.length} Trục Năng lực &amp; Ngân hàng ${QUIZ_QUESTIONS.length} Câu hỏi</h3> <span class="text-xs font-mono text-amber-400">Kỷ lục Quiz: <strong>${appState.quizBest}</strong> • Nhớ vững SRS: <strong class="text-emerald-400">${srsMasteredCount}</strong></span> </div> <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"> ${radar.map(r => `
              <div class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1.5"> <div class="flex items-center justify-between"> <span class="font-semibold text-slate-200">${escapeHtml(r.label)}</span> <span class="font-mono font-bold ${r.pct >= 75 ? 'text-emerald-400' : r.pct >= 40 ? 'text-amber-400' : 'text-slate-400'}">${r.pct}%</span> </div> <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"> <div class="h-full bg-gradient-to-r from-sky-500 to-emerald-400" style="width:${r.pct}%"></div> </div> </div> `).join('')}
          </div> </div> <!-- Quiz Filters & Spaced Repetition (SRS) Review Queue --> <div class="pt-3 border-t border-cad-border space-y-2.5 text-xs"> <div class="flex flex-wrap items-center gap-1.5"> <span class="font-mono text-slate-400 mr-1">Cấp độ:</span> ${[['all', 'Tất cả'], ['track-0', 'Cấp 0'], ['track-1', 'Cấp 1'], ['track-2', 'Cấp 2'], ['track-3', 'Cấp 3'], ['track-4', 'Cấp 4']].map(([id, lbl]) => `
              <button type="button" data-q-track="${id}" class="q-track-btn min-h-[36px] px-2.5 py-1.5 rounded-lg font-semibold border ${!smartReviewMode && activeTrackFilter === id ? 'bg-amber-500/20 text-amber-300 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${lbl}</button> `).join('')}
            <button type="button" id="btn-smart-review" class="ml-auto min-h-[36px] px-3 py-1.5 rounded-lg font-bold border transition ${smartReviewMode ? 'bg-rose-500 text-white border-rose-400' : 'bg-rose-500/15 text-rose-300 border-rose-500/40 hover:bg-rose-500/25'}"> Ôn tập SRS đến hạn (${srsDueIds.length})
            </button> </div> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="flex flex-wrap gap-1.5"> ${QUIZ_AXES.map(ax => `
                <button type="button" data-q-axis="${ax.id}" class="q-axis-btn min-h-[36px] px-2.5 py-1.5 rounded-lg border text-[11px] ${!smartReviewMode && activeAxis === ax.id ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-400 border-cad-border hover:text-white'}">${ax.label}</button> `).join('')}
            </div> <button type="button" id="btn-shuffle-quiz" class="min-h-[36px] px-3 py-1.5 rounded-lg border border-cad-border bg-cad-elevated text-slate-200 hover:border-amber-400 font-semibold">Xáo trộn đề</button> </div> </div> </div> </div> <!-- 1-Tap / Swipe Flashcards (70 Terms) -->
    <div id="debug-sim-panel" class="${mobileQuizTab === 'debug' ? 'block' : 'hidden'} ${desktopDebugMode ? 'lg:block' : 'lg:hidden'} rounded-xl border border-rose-500/40 bg-cad-panel p-4 sm:p-6">
      ${renderDebugSimulatorHtml()}
    </div>
    <div id="flashcard-panel" class="${mobileQuizTab === 'flashcard' ? 'block' : 'hidden'} ${desktopFlashcardMode ? 'lg:block' : 'lg:hidden'} rounded-xl border border-teal-500/40 bg-cad-panel p-4 sm:p-6">
      ${renderFlashcardHtml()}
    </div>
    <!-- Active Question Card --> <div id="quiz-card-wrap" class="${mobileQuizTab === 'exam' ? 'block' : 'hidden'} ${(desktopFlashcardMode || desktopDebugMode) ? 'lg:hidden' : 'lg:block'} rounded-xl border border-cad-border bg-cad-panel p-4 sm:p-6"> ${renderQuizCardHtml()}
    </div> `;

  bindAssessmentEvents();

  sec.querySelectorAll('.quiz-mob-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      mobileQuizTab = btn.dataset.quizMobTab || 'exam';
      renderAssessmentView();
    });
  });

  sec.querySelector('#btn-toggle-flashcards')?.addEventListener('click', () => {
    desktopFlashcardMode = !desktopFlashcardMode;
    if (desktopFlashcardMode) desktopDebugMode = false;
    renderAssessmentView();
  });

  sec.querySelector('#btn-toggle-debug-sim')?.addEventListener('click', () => {
    desktopDebugMode = !desktopDebugMode;
    if (desktopDebugMode) desktopFlashcardMode = false;
    renderAssessmentView();
  });

  sec.querySelectorAll('.dbg-case-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeDebugIdx = Number(btn.dataset.dbgIdx || 0);
      renderAssessmentView();
    });
  });

  sec.querySelectorAll('.dbg-inst-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = DEBUG_BENCH_CASES[activeDebugIdx] || DEBUG_BENCH_CASES[0];
      const inst = btn.dataset.dbgInst;
      if (!debugProbedMap[c.id]) debugProbedMap[c.id] = [];
      if (inst && !debugProbedMap[c.id].includes(inst)) {
        debugProbedMap[c.id].push(inst);
      }
      renderAssessmentView();
    });
  });

  sec.querySelectorAll('.dbg-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = getShuffledDebugCase(DEBUG_BENCH_CASES[activeDebugIdx] || DEBUG_BENCH_CASES[0]);
      const pick = Number(btn.dataset.dbgOpt);
      debugPickedMap[c.id] = pick;
      if (pick === c.answer) {
        if (!appState.solvedDebugCases) appState.solvedDebugCases = {};
        if (!appState.solvedDebugCases[c.id]) {
          appState.solvedDebugCases[c.id] = true;
          saveState();
          showToast(`Chẩn đoán chính xác ${c.code}! (+40 XP Bench Debug)`, 'success');
        } else {
          showToast(`Chính xác! Bạn đã làm chủ ca ${c.code}.`, 'success');
        }
      } else {
        showToast('Chưa đúng nguyên nhân gốc — hãy dùng thêm máy đo (VOM / Scope / Nhiệt) ở trên!', 'warn');
      }
      renderAssessmentView();
    });
  });

  const fcStage = sec.querySelector('#flashcard-stage');
  if (fcStage) {
    fcStage.addEventListener('click', () => {
      flashcardFlipped = !flashcardFlipped;
      renderAssessmentView();
    });
    let touchStartX = 0;
    fcStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches?.[0]?.clientX || 0;
    }, { passive: true });
    fcStage.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches?.[0]?.clientX || 0) - touchStartX;
      if (Math.abs(dx) > 55) {
        if (dx > 0) sec.querySelector('#btn-fc-good')?.click();
        else sec.querySelector('#btn-fc-again')?.click();
      }
    }, { passive: true });
  }

  sec.querySelector('#btn-fc-again')?.addEventListener('click', () => {
    const curIdx = flashcardIdx % GLOSSARY_TERMS.length;
    if (!flashcardReviewQueue.includes(curIdx)) {
      flashcardReviewQueue.push(curIdx);
    }
    if (flashcardReviewQueue.length >= 3) {
      flashcardIdx = flashcardReviewQueue.shift();
    } else {
      flashcardIdx = (flashcardIdx + 1) % GLOSSARY_TERMS.length;
    }
    flashcardFlipped = false;
    renderAssessmentView();
  });

  sec.querySelector('#btn-fc-good')?.addEventListener('click', () => {
    const item = GLOSSARY_TERMS[flashcardIdx % GLOSSARY_TERMS.length];
    if (!appState.masteredFlashcards) appState.masteredFlashcards = {};
    if (item && !appState.masteredFlashcards[item.term]) {
      appState.masteredFlashcards[item.term] = true;
      saveState();
      showToast(`Đã thuộc "${item.term}"! (+10 XP)`, 'success');
    }
    flashcardIdx = (flashcardIdx + 1) % GLOSSARY_TERMS.length;
    flashcardFlipped = false;
    renderAssessmentView();
  });

  sec.querySelector('#btn-start-micro-drill')?.addEventListener('click', () => {
    smartReviewMode = false;
    assessmentMode = 'micro';
    mobileQuizTab = 'exam';
    desktopFlashcardMode = false;
    desktopDebugMode = false;
    buildSession(true);
    renderAssessmentView();
    showToast('Bắt đầu phiên Luyện nhanh 5 phút (ưu tiên thẻ FSRS yếu nhất)!', 'info');
  });
  sec.querySelector('#btn-start-mock-interview')?.addEventListener('click', () => {
    smartReviewMode = false;
    assessmentMode = 'interview';
    mobileQuizTab = 'exam';
    desktopFlashcardMode = false;
    desktopDebugMode = false;
    buildSession(true);
    renderAssessmentView();
    showToast('Bắt đầu bài thi Mock Interview Hardware Engineer (15 câu / 15 phút)!', 'warn');
  });

  if (window.lucide) lucide.createIcons();
}

function renderQuizCardHtml() {
  if (sessionPool.length === 0) {
    return `
      <div class="py-8 text-center space-y-3"> <div class="text-base font-bold text-emerald-400">${smartReviewMode ? 'Tuyệt vời! Bạn đã dọn sạch hàng đợi Ôn tập Ngắt quãng (SRS) hôm nay.' : 'Không có câu hỏi khớp bộ lọc hiện tại.'}</div> <button type="button" id="btn-reset-qfilter" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Quay lại toàn bộ ${QUIZ_QUESTIONS.length} câu hỏi</button> </div> `;
  }

  if (sessionFinished) {
    const pct = Math.round((sessionScore / sessionPool.length) * 100);
    return `
      <div class="space-y-4"> <div class="text-center space-y-2 pb-4 border-b border-cad-border"> <div class="text-xs font-mono uppercase text-amber-400">Hoàn thành phiên đánh giá</div> <div class="text-3xl font-mono font-bold ${pct >= 80 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-rose-400'}">${sessionScore} / ${sessionPool.length} (${pct}%)</div> <p class="text-xs text-slate-300">${pct >= 85 ? 'Xuất sắc! Năng lực rất vững — bạn sẵn sàng tiến lên cấp độ tiếp theo.' : 'Các câu làm sai đã tự động lưu vào Hàng đợi "Ôn câu từng sai" để bạn luyện lại cho đến khi làm đúng 2 lần liên tiếp!'}</p> <div class="pt-2 flex justify-center gap-2"> <button type="button" id="btn-quiz-retry" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs">Làm đề mới (Xáo trộn)</button> </div> </div> ${sessionMissed.length ? `
          <div class="space-y-2.5"> <div class="text-xs font-mono uppercase text-rose-400">Xem lại ${sessionMissed.length} câu trả lời chưa đúng</div> ${sessionMissed.map(m => `
              <div class="p-3.5 rounded-xl bg-cad-bg border border-rose-500/35 text-xs space-y-1.5"> <div class="font-bold text-white">${escapeHtml(m.q)}</div> <div class="text-emerald-300"><strong>Đáp án đúng:</strong> ${escapeHtml(m.options[m.answer])}</div> <div class="text-slate-300 leading-relaxed">${escapeHtml(m.explain)}</div> </div> `).join('')}
          </div> ` : ''}
      </div> `;
  }

  const q = sessionPool[currentIdx];
  const bloomMap = { remember: ['Ghi nhớ', 'text-sky-300 border-cad-border bg-sky-500/15'], understand: ['Thông hiểu', 'text-teal-300 border-cad-border bg-teal-500/15'], calculate: ['Tính toán', 'text-amber-300 border-cad-border bg-amber-500/15'], analyze: ['Phân tích lỗi', 'text-purple-300 border-cad-border bg-purple-500/15'] };
  const [bLbl, bCls] = bloomMap[q.bloom] || bloomMap.remember;
  const axLbl = QUIZ_AXES.find(a => a.id === q.axis)?.label || q.axis;
  const srsCard = appState.srsCards?.[q.id];
  const srsBadge = srsCard
    ? `<span class="px-2 py-0.5 rounded font-mono text-[10px] border ${srsCard.box <= 1 ? 'border-rose-500/40 bg-rose-500/15 text-rose-300' : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'}">SRS Hộp ${srsCard.box}/5</span>`
    : '';

  return `
    <div class="space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 text-xs"> <div class="flex flex-wrap items-center gap-1.5"> <span class="font-mono font-bold text-amber-400">Câu ${currentIdx + 1}/${sessionPool.length}</span> <span class="px-2 py-0.5 rounded font-mono text-[10px] border ${bCls}">${bLbl}</span> <span class="px-2 py-0.5 rounded font-mono text-[10px] border border-cad-border bg-cad-bg text-slate-300">${escapeHtml(axLbl)}</span> ${srsBadge}
        </div> <span class="font-mono text-emerald-400">Điểm phiên: <strong>${sessionScore}</strong></span> </div> <h3 class="text-base sm:text-lg font-bold text-white leading-snug">${escapeHtml(q.q)}</h3> <div class="space-y-2" id="quiz-options-list"> ${q.options.map((opt, i) => `
          <button type="button" data-q-opt="${i}" class="quiz-opt-btn w-full min-h-[48px] flex items-center text-left px-3.5 py-3 rounded-xl border border-cad-border bg-cad-bg hover:border-sky-400 text-xs sm:text-sm text-slate-200 transition leading-snug"> <span class="font-mono font-bold text-amber-400 mr-2">${String.fromCharCode(65 + i)}.</span>${escapeHtml(opt)}
          </button> `).join('')}
      </div> <div id="quiz-explain-box" class="hidden p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed"></div> <div class="flex justify-end"> <button type="button" id="btn-quiz-next" class="hidden w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-xs"> ${currentIdx + 1 < sessionPool.length ? 'Câu tiếp theo →' : 'Xem kết quả & Radar'}
        </button> </div> </div> `;
}

function bindAssessmentEvents() {
  const sec = document.getElementById('view-quiz');
  if (!sec) return;

  sec.querySelector('#btn-boost-weakest')?.addEventListener('click', e => {
    appState.activeTrackId = e.currentTarget.dataset.weakTrack || 'track-1';
    saveState();
    switchView('curriculum');
  });

  sec.querySelectorAll('.q-track-btn').forEach(b => {
    b.addEventListener('click', () => {
      assessmentMode = 'standard';
      smartReviewMode = false;
      activeTrackFilter = b.dataset.qTrack;
      mobileQuizTab = 'exam';
      buildSession(true);
      renderAssessmentView();
    });
  });

  sec.querySelectorAll('.q-axis-btn').forEach(b => {
    b.addEventListener('click', () => {
      assessmentMode = 'standard';
      smartReviewMode = false;
      activeAxis = b.dataset.qAxis;
      mobileQuizTab = 'exam';
      buildSession(true);
      renderAssessmentView();
    });
  });

  sec.querySelector('#btn-smart-review')?.addEventListener('click', () => {
    assessmentMode = 'standard';
    smartReviewMode = !smartReviewMode;
    mobileQuizTab = 'exam';
    buildSession(true);
    renderAssessmentView();
  });

  sec.querySelector('#btn-shuffle-quiz')?.addEventListener('click', () => {
    buildSession(true);
    renderAssessmentView();
    showToast('Đã xáo trộn bộ câu hỏi mới!', 'info');
  });

  sec.querySelector('#btn-reset-qfilter')?.addEventListener('click', () => {
    assessmentMode = 'standard';
    smartReviewMode = false;
    activeAxis = 'all';
    activeTrackFilter = 'all';
    buildSession(true);
    renderAssessmentView();
  });

  sec.querySelector('#btn-quiz-retry')?.addEventListener('click', () => {
    buildSession(true);
    renderAssessmentView();
  });

  sec.querySelectorAll('.quiz-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (answeredCurrent) return;
      answeredCurrent = true;
      const picked = Number(btn.dataset.qOpt);
      const q = sessionPool[currentIdx];
      const ok = picked === q.answer;
      recordQuestionOutcome(q.id, q.axis, ok);

      if (ok) {
        sessionScore++;
        if (sessionScore > appState.quizBest) { appState.quizBest = sessionScore; saveState(); }
      } else {
        sessionMissed.push(q);
      }

      sec.querySelectorAll('.quiz-opt-btn').forEach((b, idx) => {
        b.disabled = true;
        if (idx === q.answer) b.className = 'quiz-opt-btn w-full min-h-[48px] flex items-center text-left px-3.5 py-3 rounded-xl border border-emerald-400 bg-emerald-500/20 text-xs sm:text-sm text-emerald-100 font-semibold leading-snug';
        else if (idx === picked && !ok) b.className = 'quiz-opt-btn w-full min-h-[48px] flex items-center text-left px-3.5 py-3 rounded-xl border border-rose-400 bg-rose-500/20 text-xs sm:text-sm text-rose-100 leading-snug';
      });

      const exp = sec.querySelector('#quiz-explain-box');
      if (exp) {
        exp.classList.remove('hidden');
        exp.className = `p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed border ${ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/10 border-rose-500/40 text-rose-200'}`;
        exp.innerHTML = `<strong>${ok ? ' Chính xác (+20 XP khi phá kỷ lục phiên):' : ' Chưa chính xác (Đã thêm vào hàng đợi ôn lại):'}</strong> ${escapeHtml(q.explain)}`;
      }
      sec.querySelector('#btn-quiz-next')?.classList.remove('hidden');
    });
  });

  sec.querySelector('#btn-quiz-next')?.addEventListener('click', () => {
    if (currentIdx + 1 < sessionPool.length) {
      currentIdx++;
      answeredCurrent = false;
      renderAssessmentView();
    } else {
      sessionFinished = true;
      renderAssessmentView();
    }
  });
}


function renderFlashcardHtml() {
  const total = GLOSSARY_TERMS.length;
  const item = GLOSSARY_TERMS[flashcardIdx % total];
  const masteredCnt = Object.keys(appState.masteredFlashcards || {}).length;
  const isMastered = !!appState.masteredFlashcards?.[item.term];
  return `
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2 text-xs font-mono">
        <span class="text-teal-400 font-bold">THẺ ${(flashcardIdx % total) + 1} / ${total}</span>
        <span class="text-emerald-400 tabular-nums">Đã thuộc: <strong>${masteredCnt}/${total}</strong></span>
      </div>
      <button type="button" id="flashcard-stage" class="w-full min-h-[210px] p-5 rounded-2xl border ${flashcardFlipped ? 'border-teal-400 bg-teal-500/10' : 'border-cad-border bg-cad-bg'} text-left flex flex-col justify-between gap-3 transition cursor-pointer">
        <div class="flex items-center justify-between gap-2 text-[10px] font-mono uppercase">
          <span class="px-2 py-0.5 rounded bg-cad-panel border border-cad-border text-sky-300">${escapeHtml(item.cat || 'thuật ngữ')}</span>
          <span class="text-slate-400">${flashcardFlipped ? 'Mặt sau • Giải thích' : 'Chạm để lật thẻ • Vuốt trái/phải'}</span>
        </div>
        ${!flashcardFlipped ? `
          <div class="py-4 text-center space-y-2">
            <div class="text-xl sm:text-2xl font-bold text-white tracking-tight">${escapeHtml(item.term)}</div>
            <div class="text-xs text-slate-400">Chạm vào thẻ để kiểm tra ý nghĩa kỹ thuật</div>
          </div>
        ` : `
          <div class="space-y-2">
            <div class="text-base font-bold text-teal-300">${escapeHtml(item.term)} — ${escapeHtml(item.short)}</div>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${escapeHtml(item.desc)}</p>
          </div>
        `}
        <div class="text-[10px] font-mono text-right ${isMastered ? 'text-emerald-400' : 'text-slate-500'}">${isMastered ? '✓ Đã đánh dấu thuộc' : 'Chưa thuộc'}</div>
      </button>
      <div class="grid grid-cols-2 gap-2.5 text-xs font-bold">
        <button type="button" id="btn-fc-again" class="min-h-[48px] px-4 py-3 rounded-xl border border-rose-500/45 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 transition">← Cần ôn lại</button>
        <button type="button" id="btn-fc-good" class="min-h-[48px] px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition">Đã thuộc (+10 XP) →</button>
      </div>
    </div>`;
}


function renderDebugSimulatorHtml() {
  const c = getShuffledDebugCase(DEBUG_BENCH_CASES[activeDebugIdx] || DEBUG_BENCH_CASES[0]);
  const probed = debugProbedMap[c.id] || [];
  const picked = debugPickedMap[c.id];
  const solvedCount = DEBUG_BENCH_CASES.filter(x => appState.solvedDebugCases?.[x.id]).length;
  const isSolved = !!appState.solvedDebugCases?.[c.id];

  const instMeta = [
    { id: 'vom', label: 'Đồng hồ VOM', sub: 'Đo áp / Thông mạch', icon: 'activity' },
    { id: 'psu', label: 'Nguồn CC Bench', sub: 'Đo dòng tiêu thụ', icon: 'zap' },
    { id: 'scope', label: 'Oscilloscope', sub: 'Soi dạng sóng / Gai', icon: 'scan-search' },
    { id: 'thermal', label: 'Camera Nhiệt', sub: 'Soi điểm nóng °C', icon: 'cpu' }
  ];

  return `
    <div class="space-y-4 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
        <div>
          <span class="font-mono text-[10px] uppercase tracking-wider text-rose-400">Phỏng vấn Thực chiến • Live Bench Debug Simulator (v16.2)</span>
          <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">Thực hành Đo đạc &amp; Bắt bệnh Mạch thật (${solvedCount}/${DEBUG_BENCH_CASES.length} ca đạt)</h3>
        </div>
        <span class="px-2.5 py-1 rounded-full font-mono text-[11px] font-bold ${isSolved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/15 text-amber-300 border border-amber-500/40'}">${escapeHtml(c.code)} • ${escapeHtml(c.difficulty)}${isSolved ? ' • ✓ ĐÃ GIẢI' : ''}</span>
      </div>

      <div class="flex flex-nowrap overflow-x-auto snap-x no-scrollbar gap-2 pb-1">
        ${DEBUG_BENCH_CASES.map((item, idx) => {
          const ok = !!appState.solvedDebugCases?.[item.id];
          const active = idx === activeDebugIdx;
          return `
            <button type="button" data-dbg-idx="${idx}" class="dbg-case-btn snap-start shrink-0 min-h-[40px] px-3 py-2 rounded-xl border text-left transition ${
              active ? 'bg-rose-500 text-white border-rose-400 font-bold' : ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300 hover:border-slate-500'
            }">
              <span class="font-mono text-[10px] block opacity-85">${escapeHtml(item.code)} ${ok ? '✓' : ''}</span>
              <span class="text-[11px] line-clamp-1 max-w-[180px]">${escapeHtml(item.title)}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1.5">
        <div class="font-mono text-[10px] uppercase text-amber-400 font-bold">Hiện tượng trên bàn Lab / Đề bài Phỏng vấn</div>
        <h4 class="text-sm sm:text-base font-bold text-white">${escapeHtml(c.title)}</h4>
        <p class="text-slate-300 leading-relaxed">${escapeHtml(c.symptom)}</p>
      </div>

      <div class="space-y-2">
        <div class="font-mono text-[10px] uppercase text-sky-400 font-bold">Bước 1 — Chọn Thiết bị Đo để Thu thập Bằng chứng (${probed.length}/4 đã đo)</div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${instMeta.map(im => {
            const done = probed.includes(im.id);
            return `
              <button type="button" data-dbg-inst="${im.id}" class="dbg-inst-btn min-h-[44px] p-2.5 rounded-xl border text-left transition flex items-start gap-2 ${
                done ? 'bg-sky-500/15 border-sky-400 text-sky-200' : 'bg-cad-bg border-cad-border text-slate-200 hover:border-sky-400'
              }">
                <i data-lucide="${im.icon}" class="w-4 h-4 text-sky-400 shrink-0 mt-0.5"></i>
                <div class="min-w-0">
                  <div class="font-bold text-[11px] truncate">${im.label} ${done ? '✓' : ''}</div>
                  <div class="text-[10px] text-slate-400 truncate">${im.sub}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
        <div id="dbg-probe-log" class="space-y-1.5">
          ${probed.length === 0 ? `
            <div class="p-3 rounded-xl bg-cad-bg/60 border border-dashed border-cad-border text-slate-400 italic">
              Hãy chạm vào ít nhất 1–2 thiết bị đo ở trên (VOM, Nguồn CC, Oscilloscope, Camera Nhiệt) để xem thông số thực tế trước khi kết luận!
            </div>
          ` : probed.map(id => {
            const meta = instMeta.find(m => m.id === id);
            return `
              <div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/35 text-slate-200 leading-relaxed">
                <strong class="font-mono text-sky-300">[${meta ? meta.label : id}]</strong> ${escapeHtml(c.instruments[id])}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="space-y-2 pt-1">
        <div class="font-mono text-[10px] uppercase text-emerald-400 font-bold">Bước 2 — Chẩn đoán Nguyên nhân gốc &amp; Cách sửa chuẩn Kỹ sư</div>
        <div class="font-bold text-white text-sm">${escapeHtml(c.question)}</div>
        <div class="space-y-2">
          ${c.options.map((opt, idx) => {
            const isPicked = picked === idx;
            const isRight = idx === c.answer;
            let cls = 'bg-cad-bg border-cad-border text-slate-200 hover:border-amber-400';
            if (picked !== undefined) {
              if (isRight) cls = 'bg-emerald-500/15 border-emerald-400 text-emerald-200 font-semibold';
              else if (isPicked) cls = 'bg-rose-500/15 border-rose-400 text-rose-200';
            }
            return `
              <button type="button" data-dbg-opt="${idx}" class="dbg-opt-btn w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left transition flex items-start gap-2 ${cls}">
                <span class="font-mono font-bold text-amber-400 shrink-0">${String.fromCharCode(65 + idx)}.</span>
                <span class="leading-snug">${escapeHtml(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${picked !== undefined ? `
          <div class="p-3.5 rounded-xl border ${picked === c.answer ? 'bg-emerald-500/10 border-emerald-500/45 text-emerald-100' : 'bg-amber-500/10 border-amber-500/45 text-amber-100'} leading-relaxed">
            <strong class="block font-mono text-[11px] mb-1">${picked === c.answer ? '✓ PHÂN TÍCH SENIOR ENGINEER:' : '💡 GỢI Ý PHÂN TÍCH:'}</strong>
            ${escapeHtml(c.explanation)}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}
