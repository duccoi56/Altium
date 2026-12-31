// View 1: 5-Track Academy Roadmap (Zero -> Mastery), Guided Next-Lesson Card, Focus Mode, 12-Week Plan, Prev/Next Nav, Inline Tooltips, Capstones & 300k Bench Companion

import { TRACKS, ONBOARDING_QUESTIONS, CURRICULUM_STAGES, CAPSTONE_PROJECTS, BENCH_COMPANION, STUDY_PLAN_12W, STUDY_PLANS } from '../data/roadmap.js';
import {
  appState,
  saveState,
  showToast,
  switchView,
  computeGlobalStats,
  getTrackMasteryStatus,
  escapeHtml,
  annotateGlossaryHtml,
  getSrsDueIds
} from '../store.js';
import { getStageDiagram, renderTechDiagramCard, openDiagramLightbox } from '../components/tech_diagrams.js';
import { PROJECT_PATHS, POSTMORTEM_CASES } from '../data/postmortem_paths.js';
import { CAPSTONE_FLOW, getCapstoneFlowStatus } from '../data/capstone_flow.js';

let onboardingAnswers = {};
let showOnboardingPanel = false;
let showBenchPanel = false;
let showPlanPanel = false;
let activePlanPace = 'standard_6m';
let showPostMortemPanel = false;
const postMortemShuffledMap = {};

function getShuffledPostMortem(rawCase) {
  if (!rawCase) return null;
  if (!postMortemShuffledMap[rawCase.id]) {
    const tagged = rawCase.options.map((text, idx) => ({ text, isCorrect: idx === rawCase.answer }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    postMortemShuffledMap[rawCase.id] = {
      ...rawCase,
      options: tagged.map(t => t.text),
      answer: tagged.findIndex(t => t.isCorrect)
    };
  }
  return postMortemShuffledMap[rawCase.id];
}
let activeProjectPathId = null;
let activeHubDrawer = 'none'; // 'none' | 'capstone' | 'paths'

export function initRoadmapView() {
  const sec = document.getElementById('view-curriculum');
  if (!sec) return;
  showOnboardingPanel = false;
  renderRoadmapView();
}

function getNextRecommendedStage() {
  for (const st of CURRICULUM_STAGES) {
    const allStepsDone = st.steps.every(s => appState.completedSteps?.[s.id]);
    const checkDone = !!appState.solvedStageChecks?.[st.id];
    if (!allStepsDone || !checkDone) return st;
  }
  return CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1];
}

export function renderRoadmapView() {
  const sec = document.getElementById('view-curriculum');
  if (!sec) return;

  const stats = computeGlobalStats();
  const visibleTracks = appState.focusMode
    ? TRACKS.filter(t => ['track-0', 'track-1', 'track-2'].includes(t.id) || t.id === appState.activeTrackId)
    : TRACKS;

  const activeTrack = TRACKS.find(t => t.id === appState.activeTrackId) || TRACKS[0];
  const trackStages = CURRICULUM_STAGES.filter(s => s.trackId === activeTrack.id);
  const activeStage = trackStages.find(s => s.id === appState.activeStageId) || trackStages[0];
  appState.activeStageId = activeStage.id;

  const nextRec = getNextRecommendedStage();
  const nextRecTrack = TRACKS.find(t => t.id === nextRec.trackId) || TRACKS[0];
  const trackCapstones = CAPSTONE_PROJECTS.filter(c => c.trackId === activeTrack.id);
  const doneBenchCount = BENCH_COMPANION.labs.filter(b => appState.completedBenchLabs?.[b.id]).length;
  const donePmCount = POSTMORTEM_CASES.filter(c => appState.solvedPostMortems?.[c.id]).length;

  sec.innerHTML = `
    <!-- Guided "Học tiếp bài hôm nay" Hero Banner (Anti-Overload UX) --> <div class="rounded-xl border border-cad-border border-l-2 border-l-amber-500 bg-cad-panel p-3.5 sm:p-5 relative overflow-hidden"> <div class="relative flex flex-col lg:flex-row lg:items-center justify-between gap-3"> <div class="max-w-2xl space-y-1.5"> <div class="flex flex-wrap items-center gap-1.5"> <span class="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-cad-border"> <i data-lucide="graduation-cap" class="w-3 h-3"></i> 5 Cấp • ${CURRICULUM_STAGES.length} Chặng
            </span> <span class="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-cad-border"> ${escapeHtml(stats.rankTitle)}
            </span> <span class="hidden sm:inline-flex text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"> Chuỗi ${appState.studyStreakDays || 1} ngày
            </span> </div> <h1 class="text-base sm:text-xl font-bold text-white tracking-tight leading-snug"> Học tiếp: <span class="text-amber-300">Chặng ${nextRec.num} — ${escapeHtml(nextRec.title)}</span> </h1> <p class="hidden sm:block text-xs sm:text-sm text-slate-300 leading-relaxed"> ${escapeHtml(nextRecTrack.num)} (${escapeHtml(nextRecTrack.name)}) • Thời lượng ~${nextRec.duration}. Chạm vào từ gạch chấm xanh để xem giải thích ngay tại chỗ.
          </p> </div> <div class="flex flex-wrap items-center gap-2 shrink-0"> <button type="button" id="btn-continue-next" data-rec-track="${nextRec.trackId}" data-rec-stage="${nextRec.id}"
            class="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition"> <i data-lucide="play" class="w-3.5 h-3.5"></i> <span>Học tiếp →</span> </button> <button type="button" id="btn-open-roadmap-drawer" class="lg:hidden min-h-[40px] px-3 py-2 rounded-xl border border-sky-400/50 bg-sky-500/15 text-sky-300 text-xs font-bold flex items-center gap-1.5 transition"> <i data-lucide="list-tree" class="w-3.5 h-3.5"></i> <span>Mục lục (${CURRICULUM_STAGES.length})</span> </button> <button type="button" id="btn-open-sandbox-hero" class="hidden sm:flex px-3.5 py-2 rounded-xl border border-cad-border bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 text-xs font-semibold items-center gap-1.5 transition"> <i data-lucide="zap" class="w-4 h-4"></i> <span>Thí nghiệm Mạch sống</span> </button> <button type="button" id="btn-toggle-onboarding" class="min-h-[40px] px-3 py-2 rounded-xl border border-cad-border bg-cad-elevated hover:border-sky-400 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"> <i data-lucide="compass" class="w-3.5 h-3.5 text-sky-400"></i> <span>${showOnboardingPanel ? 'Ẩn định vị' : 'Định vị'}</span> </button> </div> </div> </div> ${showOnboardingPanel ? renderOnboardingHtml() : ''}

    ${renderDailyRoutineHtml(nextRec)}
    <!-- v15.5: Compact Anti-Overload Drawer Toggle for Capstone 4-Step & 3 Project Paths -->
    <div id="hub-extra-toggle-bar" class="flex flex-wrap items-center gap-2">
      <button type="button" id="btn-hub-capstone" class="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
        activeHubDrawer === 'capstone' ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-panel border-sky-500/40 text-sky-300 hover:border-sky-400'
      }">
        <i data-lucide="award" class="w-3.5 h-3.5"></i>
        <span>Dự án Liên hoàn 4 bước (${getCapstoneFlowStatus(appState).completedCount}/4) ${activeHubDrawer === 'capstone' ? '▴' : '▾'}</span>
      </button>
      <button type="button" id="btn-hub-paths" class="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
        activeHubDrawer === 'paths' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-panel border-cad-border text-slate-300 hover:text-white'
      }">
        <i data-lucide="compass" class="w-3.5 h-3.5"></i>
        <span>3 Lộ trình theo Dự án ${activeHubDrawer === 'paths' ? '▴' : '▾'}</span>
      </button>
    </div>
    <div class="${activeHubDrawer === 'capstone' ? '' : 'hidden'}">${renderCapstoneFlowHtml()}</div>
    <!-- Track Bar Header + Beginner Focus Mode + Mastery Gate + 12-Week Study Plan + 300k Bench --> <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-0.5"> <div class="hidden sm:block text-xs font-mono uppercase tracking-wider text-slate-400"> Chọn cấp độ học (${visibleTracks.length}/${TRACKS.length} Cấp hiển thị)
      </div> <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5"> <button type="button" id="btn-toggle-focus" class="shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
          appState.focusMode
            ? 'bg-teal-500/15 border-cad-border text-teal-300'
            : 'bg-cad-panel border-cad-border text-slate-300 hover:text-white'
        }"> <i data-lucide="eye" class="w-3.5 h-3.5"></i> <span>${appState.focusMode ? 'Tập trung: BẬT (Hiện 3 cấp cơ bản)' : 'Đang hiện 5 Cấp'}</span> </button> <button type="button" id="btn-toggle-mastery" class="shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-1.5 ${
          appState.masteryMode
            ? 'bg-purple-500/20 border-purple-400 text-purple-200'
            : 'bg-cad-panel border-cad-border text-slate-300 hover:text-white'
        }" title="Khi bật, cần đạt ≥ 60% cấp trước mới mở khóa cấp tiếp theo (chống nhảy cóc)"> <i data-lucide="${appState.masteryMode ? 'lock' : 'unlock'}" class="w-3.5 h-3.5"></i> <span>Kỷ luật mở cấp: ${appState.masteryMode ? 'BẬT' : 'TẮT'}</span> </button> <button type="button" id="btn-toggle-plan" class="shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-lg border border-cad-border bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 text-xs font-semibold flex items-center gap-1.5 transition"> <i data-lucide="calendar-days" class="w-3.5 h-3.5"></i> <span>Lịch học 12 tuần</span> </button> <button type="button" id="btn-toggle-bench" class="shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-xs font-semibold flex items-center gap-1.5 transition"> <i data-lucide="wrench" class="w-3.5 h-3.5"></i> <span>Thực hành tại nhà 300k (${doneBenchCount}/${BENCH_COMPANION.labs.length})</span> </button> <button type="button" id="btn-toggle-postmortem" class="shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-lg border border-rose-500/45 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-xs font-semibold flex items-center gap-1.5 transition"> <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i> <span>Chết mạch thực tế (${donePmCount}/${POSTMORTEM_CASES.length})</span> </button> </div> </div>
    <!-- Project-Based Quick Paths (v14.0) -->
    <div id="project-paths-strip" class="${activeHubDrawer === 'paths' ? 'flex lg:grid' : 'hidden'} overflow-x-auto snap-x no-scrollbar gap-2 pb-0.5 lg:grid-cols-3 lg:overflow-visible">
      ${PROJECT_PATHS.map(pp => {
        const isSel = activeProjectPathId === pp.id;
        return `<button type="button" data-project-path="${pp.id}" class="project-path-btn min-w-[230px] shrink-0 snap-start lg:min-w-0 text-left p-2.5 sm:p-3 rounded-xl border transition ${
          isSel ? 'bg-sky-500/15 border-sky-400 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
        }">
          <div class="flex items-center justify-between gap-2 text-[10px] font-mono">
            <span class="font-bold text-sky-300 uppercase">${escapeHtml(pp.badge)}</span>
            <span class="text-slate-400">${escapeHtml(pp.duration)}</span>
          </div>
          <div class="text-xs font-bold text-white mt-0.5">${escapeHtml(pp.title)}</div>
          ${isSel ? `<div class="text-[11px] text-slate-300 mt-1 leading-snug">${escapeHtml(pp.goal)}</div>
          <div class="flex flex-wrap gap-1 mt-2">${pp.stageNums.map(sn => `<span data-pp-stage="${sn}" class="pp-stage-pill px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-bold">Chặng ${sn}</span>`).join('')}</div>` : ''}
        </button>`;
      }).join('')}
    </div> <!-- 5-Track Selector Strip (Mobile Snap) / Grid (Desktop) --> <div class="flex overflow-x-auto snap-x no-scrollbar gap-2 pb-1 lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0"> ${visibleTracks.map(tr => {
        const stages = CURRICULUM_STAGES.filter(s => s.trackId === tr.id);
        const totalSt = stages.reduce((a, s) => a + s.steps.length + 1, 0);
        const doneSt = stages.reduce((a, s) => a + s.steps.filter(st => appState.completedSteps[st.id]).length + (appState.solvedStageChecks[s.id] ? 1 : 0), 0);
        const pct = Math.round((doneSt / Math.max(1, totalSt)) * 100);
        const isAct = tr.id === activeTrack.id;
        const gate = getTrackMasteryStatus(tr.id, CURRICULUM_STAGES);
        return `
          <button type="button" data-track-id="${tr.id}" data-locked="${gate.unlocked ? '0' : '1'}" class="track-card-btn min-w-[162px] shrink-0 snap-start lg:min-w-0 text-left p-2.5 sm:p-3.5 rounded-xl border transition flex flex-col justify-between gap-1.5 sm:gap-2 ${
            !gate.unlocked
              ? 'bg-cad-panel/60 border-cad-border/60 opacity-70 hover:border-cad-border'
              : isAct
              ? 'bg-cad-elevated border-cad-border ring-1 ring-amber-500/30 shadow-lg'
              : 'bg-cad-panel border-cad-border hover:border-slate-500'
          }"> <div class="space-y-1"> <div class="flex items-center justify-between gap-1"> <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${tr.badgeClass}">${tr.num}</span> <span class="text-xs font-mono font-bold ${!gate.unlocked ? 'text-purple-300' : pct === 100 ? 'text-emerald-400' : 'text-slate-400'}">${!gate.unlocked ? ' Khóa' : pct + '%'}</span> </div> <div class="font-bold text-xs sm:text-sm text-white leading-snug">${escapeHtml(tr.name)}</div> <p class="hidden sm:block text-[11px] text-slate-400 leading-relaxed line-clamp-2">${escapeHtml(tr.desc)}</p> </div> <div class="w-full h-1.5 rounded-full bg-cad-bg overflow-hidden"> <div class="h-full bg-gradient-to-r from-teal-400 via-amber-500 to-emerald-400 transition-all" style="width:${pct}%"></div> </div> </button> `;
      }).join('')}
    </div> ${showPlanPanel ? renderStudyPlanHtml() : ''}
    ${showBenchPanel ? renderBenchCompanionHtml() : ''}
    ${showPostMortemPanel ? renderPostMortemLabHtml() : ''}

    <!-- Mobile 1-Row Stage Pill Strip (< lg) -->
    <div id="mobile-stage-strip" class="lg:hidden flex overflow-x-auto snap-x no-scrollbar gap-1.5 pb-1">
      ${trackStages.map(st => {
        const isAct = st.id === activeStage.id;
        const done = st.steps.every(s => appState.completedSteps[s.id]) && !!appState.solvedStageChecks[st.id];
        return `<button type="button" data-stage-id="${st.id}" class="stage-select-btn shrink-0 snap-start min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition ${
          isAct ? 'bg-amber-500 text-slate-950 border-amber-400' :
          done ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' :
          'bg-cad-panel text-slate-300 border-cad-border'
        }">${st.num} · ${escapeHtml(st.title.slice(0, 18))}${st.title.length > 18 ? '…' : ''}</button>`;
      }).join('')}
    </div>
    <!-- Track Workspace: Stage List (Desktop) + Active Stage Detail --> <div id="stage-workspace-anchor" class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start"> <div class="hidden lg:block lg:col-span-4 space-y-2.5"> <div class="flex items-center justify-between px-1"> <h2 class="text-xs font-mono uppercase tracking-wider text-slate-400">${activeTrack.num}: ${escapeHtml(activeTrack.name)}</h2> <span class="text-[11px] font-mono text-slate-400">${trackStages.length} chặng</span> </div> ${trackStages.map(st => {
          const isAct = st.id === activeStage.id;
          const stepDone = st.steps.filter(s => appState.completedSteps[s.id]).length;
          const checkDone = !!appState.solvedStageChecks[st.id];
          const allDone = stepDone === st.steps.length && checkDone;
          return `
            <button type="button" data-stage-id="${st.id}" class="stage-select-btn w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
              isAct ? 'bg-cad-elevated border-cad-border shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }"> <div class="w-9 h-8 rounded-lg flex items-center justify-center font-mono text-[11px] font-bold shrink-0 ${
                allDone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                isAct ? 'bg-amber-500/20 text-amber-300 border border-cad-border' :
                'bg-cad-bg text-slate-400 border border-cad-border'
              }">${allDone ? '✓' : st.num}</div> <div class="min-w-0 flex-1"> <div class="text-xs sm:text-sm font-bold text-white leading-snug">${escapeHtml(st.title)}</div> <div class="text-[11px] font-mono text-slate-400 mt-0.5 truncate">${escapeHtml(st.subtitle)}</div> <div class="flex items-center justify-between mt-1.5 text-[10px] font-mono text-slate-400"> <span>${st.duration}</span> <span class="${allDone ? 'text-emerald-400' : 'text-amber-400'}">${stepDone}/${st.steps.length} mục${checkDone ? ' • Đạt check' : ''}</span> </div> </div> </button> `;
        }).join('')}
      </div> <div class="lg:col-span-8 space-y-4"> <div class="rounded-xl border border-cad-border bg-cad-panel p-5 sm:p-6 space-y-5"> <div class="flex flex-wrap items-start justify-between gap-3 border-b border-cad-border pb-4"> <div class="max-w-xl"> <div class="flex items-center gap-2 text-xs font-mono text-amber-400"> <span>CHẶNG ${activeStage.num}</span><span>•</span><span>${activeStage.duration}</span> </div> <h3 class="text-lg sm:text-xl font-bold text-white mt-1">${escapeHtml(activeStage.title)}</h3> <p class="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">${annotateGlossaryHtml(activeStage.summary)}</p> </div> ${activeStage.actionLink ? `
              <button type="button" id="stage-deep-link" data-target-view="${activeStage.actionLink.view}" data-target-sub="${activeStage.actionLink.sub || ''}"
                class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shrink-0 transition"> <i data-lucide="arrow-up-right" class="w-4 h-4"></i> <span>${escapeHtml(activeStage.actionLink.label)}</span> </button> ` : ''}
          </div> ${activeStage.intuition ? `
            <div class="p-3.5 rounded-xl bg-teal-500/10 border border-cad-border flex items-start gap-3 text-xs sm:text-sm text-teal-100 leading-relaxed"> <i data-lucide="lightbulb" class="w-5 h-5 text-teal-400 shrink-0 mt-0.5"></i> <div><strong class="text-teal-300">Hiểu trực quan trong 10 giây:</strong> ${annotateGlossaryHtml(activeStage.intuition)}</div> </div> ` : ''}
          ${renderTechDiagramCard(getStageDiagram(activeStage.num))}

          <div class="space-y-2.5"> <div class="text-xs font-mono uppercase tracking-wider text-sky-400">Bước thực hành (Chạm từ gạch chấm xanh để xem giải thích nhanh)</div> ${activeStage.steps.map(step => {
              const checked = !!appState.completedSteps[step.id];
              return `
                <div class="flex items-start gap-3 p-3 rounded-xl border transition ${
                  checked ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-cad-bg border-cad-border hover:border-slate-500'
                }"> <input type="checkbox" class="stage-step-cb mt-1 accent-emerald-500 w-4 h-4 shrink-0 cursor-pointer" data-step-id="${step.id}" ${checked ? 'checked' : ''} /> <div class="flex-1 text-xs sm:text-sm ${checked ? 'text-emerald-200' : 'text-slate-200'} leading-relaxed"> <span>${annotateGlossaryHtml(step.text)}</span> ${step.keys?.length ? `<span class="inline-flex flex-wrap gap-1 ml-2">${step.keys.map(k => `<kbd class="kbd-key">${escapeHtml(k)}</kbd>`).join('')}</span>` : ''}
                  </div> </div> `;
            }).join('')}
          </div> <div class="p-3.5 rounded-xl bg-amber-500/10 border border-cad-border flex items-start gap-3 text-xs sm:text-sm text-amber-100 leading-relaxed"> <i data-lucide="shield-alert" class="w-5 h-5 text-amber-400 shrink-0 mt-0.5"></i> <div><strong class="text-amber-300">Kinh nghiệm Kỹ sư thực chiến:</strong> ${annotateGlossaryHtml(activeStage.tip)}</div> </div> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex items-center justify-between gap-2"> <span class="text-xs font-mono uppercase tracking-wider text-purple-400">Thử thách chốt chặng (+30 XP)</span> ${appState.solvedStageChecks[activeStage.id] ? '<span class="text-xs font-mono text-emerald-400 font-bold"> Đã đạt</span>' : ''}
            </div> <p class="text-xs sm:text-sm font-semibold text-white leading-relaxed">${annotateGlossaryHtml(activeStage.check.q)}</p> <div class="grid grid-cols-1 sm:grid-cols-2 gap-2"> ${activeStage.check.options.map((opt, idx) => `
                <button type="button" data-check-idx="${idx}" class="stage-check-opt text-left p-3 rounded-xl border border-cad-border bg-cad-panel hover:border-sky-400 text-xs text-slate-200 transition"> <span class="font-mono font-bold text-amber-400 mr-1.5">${String.fromCharCode(65 + idx)}.</span>${escapeHtml(opt)}
                </button> `).join('')}
            </div> <div id="stage-check-feedback" class="text-xs leading-relaxed ${appState.solvedStageChecks[activeStage.id] ? 'text-emerald-300' : 'hidden'}"> ${appState.solvedStageChecks[activeStage.id] ? `<strong>Chính xác:</strong> ${annotateGlossaryHtml(activeStage.check.explain)}` : ''}
            </div> </div> <!-- Seamless Prev / Next Stage Navigation --> ${(() => {
            const idx = CURRICULUM_STAGES.findIndex(s => s.id === activeStage.id);
            const prevSt = idx > 0 ? CURRICULUM_STAGES[idx - 1] : null;
            const nextSt = idx >= 0 && idx < CURRICULUM_STAGES.length - 1 ? CURRICULUM_STAGES[idx + 1] : null;
            return `
              <div class="pt-3 border-t border-cad-border flex flex-wrap items-center justify-between gap-2 text-xs"> ${prevSt ? `
                  <button type="button" id="btn-prev-stage" data-st-id="${prevSt.id}" data-tr-id="${prevSt.trackId}" class="px-3 py-2 rounded-xl border border-cad-border bg-cad-bg hover:border-slate-400 text-slate-300 hover:text-white font-semibold transition"> ← Chặng ${prevSt.num}: ${escapeHtml(prevSt.title.slice(0, 26))}${prevSt.title.length > 26 ? '…' : ''}
                  </button> ` : '<span></span>'}
                ${nextSt ? `
                  <button type="button" id="btn-next-stage" data-st-id="${nextSt.id}" data-tr-id="${nextSt.trackId}" class="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-cad-border text-sky-300 font-bold transition ml-auto"> Chặng kế (${nextSt.num}): ${escapeHtml(nextSt.title.slice(0, 26))}${nextSt.title.length > 26 ? '…' : ''} →
                  </button> ` : '<span class="font-mono text-emerald-400 font-bold"> Chặng cuối Mastery!</span>'}
              </div> `;
          })()}
        </div> ${trackCapstones.map(cap => {
          const capDone = cap.checklist.filter(c => appState.completedCapstones[c.id]).length;
          return `
            <div class="rounded-xl border border-emerald-500/35 bg-cad-panel p-5 space-y-3.5"> <div class="flex flex-wrap items-center justify-between gap-2"> <div> <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">${cap.badge}</span> <h4 class="text-base font-bold text-white mt-1.5">Dự án Thực chiến: ${escapeHtml(cap.title)}</h4> </div> <span class="text-xs font-mono font-bold text-emerald-400">${capDone}/${cap.checklist.length} tiêu chí</span> </div> <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${annotateGlossaryHtml(cap.spec)}</p> ${cap.toolRubric ? `
                <div class="p-3 rounded-xl bg-sky-500/10 border border-cad-border text-xs text-sky-100 leading-relaxed"> <strong class="text-sky-300"> Bài tập Thực hành Công cụ thật:</strong> ${annotateGlossaryHtml(cap.toolRubric)}
                </div> ` : ''}
              <div class="space-y-2"> ${cap.checklist.map(item => {
                  const ck = !!appState.completedCapstones[item.id];
                  return `
                    <label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs transition ${
                      ck ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300 hover:border-slate-500'
                    }"> <input type="checkbox" class="capstone-cb mt-0.5 accent-emerald-500 w-4 h-4 shrink-0" data-cap-id="${item.id}" ${ck ? 'checked' : ''} /> <span>${escapeHtml(item.text)}</span> </label> `;
                }).join('')}
              </div> </div> `;
        }).join('')}
      </div> </div>
    <!-- Mobile 30-Stage Navigator Bottom Sheet -->
    <div id="roadmap-drawer-sheet" role="dialog" aria-modal="true" aria-label="Mục lục 30 chặng học" class="hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end justify-center">
      <div class="ios-sheet-panel w-full max-w-xl max-h-[82vh] flex flex-col rounded-t-2xl border-t border-x border-cad-border bg-cad-panel shadow-2xl">
        <div class="p-3.5 border-b border-cad-border flex items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-mono uppercase text-sky-400">Điều hướng nhanh • 5 Cấp • ${CURRICULUM_STAGES.length} Chặng</div>
            <h3 class="text-sm font-bold text-white">Chọn Chặng học bất kỳ</h3>
          </div>
          <button type="button" id="btn-close-roadmap-drawer" class="w-9 h-9 rounded-lg bg-cad-elevated text-slate-300 hover:text-white font-mono text-base flex items-center justify-center">&times;</button>
        </div>
        <div class="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
          ${TRACKS.map(tr => {
            const trStages = CURRICULUM_STAGES.filter(s => s.trackId === tr.id);
            return `
              <div class="space-y-1.5">
                <div class="text-[11px] font-mono font-bold text-amber-400 px-1">${escapeHtml(tr.num)} — ${escapeHtml(tr.name)}</div>
                <div class="grid grid-cols-1 gap-1.5">
                  ${trStages.map(st => {
                    const isAct = st.id === activeStage.id;
                    const done = st.steps.every(s => appState.completedSteps[s.id]) && !!appState.solvedStageChecks[st.id];
                    return `
                      <button type="button" data-drawer-track="${tr.id}" data-drawer-stage="${st.id}" class="drawer-stage-btn w-full min-h-[44px] text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs transition ${
                        isAct ? 'bg-amber-500/20 border-amber-400 text-white font-bold' :
                        done ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' :
                        'bg-cad-bg border-cad-border text-slate-300'
                      }">
                        <span class="truncate"><strong class="font-mono text-amber-300 mr-1.5">${st.num}</strong>${escapeHtml(st.title)}</span>
                        <span class="font-mono text-[10px] shrink-0 text-slate-400">${st.duration}</span>
                      </button>`;
                  }).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    </div> `;

  bindRoadmapEvents(activeStage);
  if (window.lucide) lucide.createIcons();
}

function renderStudyPlanHtml() {
  const plan = STUDY_PLANS[activePlanPace] || STUDY_PLANS.standard_6m;
  return `
    <div id="study-plan-panel" class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-3 border-b border-cad-border pb-3"> <div> <span class="text-[11px] font-mono uppercase tracking-wider text-sky-400">Lộ trình Tự học Thực tế • ${escapeHtml(plan.effort)}</span> <h3 class="text-base font-bold text-white mt-0.5">${escapeHtml(plan.label)} — từ Mất gốc → Senior</h3> <p class="text-xs text-slate-400 mt-0.5">${escapeHtml(plan.desc)}</p> </div> <div class="flex flex-wrap items-center gap-1.5"> ${Object.values(STUDY_PLANS).map(sp => `
            <button type="button" data-plan-pace="${sp.id}" class="plan-pace-btn min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              activePlanPace === sp.id ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
            }">${escapeHtml(sp.label.split('(')[0].trim())}</button> `).join('')}
          <button type="button" id="btn-close-plan" class="ml-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-xs font-semibold text-slate-300 hover:text-white transition">Thu gọn</button> </div> </div> <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs"> ${plan.phases.map(p => `
          <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border flex flex-col justify-between gap-2.5"> <div class="space-y-1"> <div class="flex items-center justify-between gap-2"> <span class="font-mono font-bold text-amber-400">${escapeHtml(p.weeks)}</span> <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-cad-border">${escapeHtml(p.badge)}</span> </div> <div class="font-bold text-white">${escapeHtml(p.title)}</div> <p class="text-slate-400 leading-relaxed">${escapeHtml(p.goal)}</p> </div> <button type="button" data-plan-track="${p.trackId}" class="plan-jump-btn self-start min-h-[36px] px-3 py-1.5 rounded-lg border border-cad-border bg-cad-panel text-xs font-mono font-bold text-sky-400 hover:text-amber-300 transition">Mở cấp độ này →</button> </div> `).join('')}
      </div> </div> `;
}

function renderBenchCompanionHtml() {
  return `
    <div id="bench-companion-panel" class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[11px] font-mono uppercase tracking-wider text-emerald-400">Cầu nối Web → Bàn làm việc thật (Hands-on Bench)</span> <h3 class="text-base font-bold text-white mt-0.5">${escapeHtml(BENCH_COMPANION.kitTitle)}</h3> </div> <button type="button" id="btn-close-bench" class="min-h-[36px] px-3 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-xs font-semibold text-slate-300 hover:text-white transition">Thu gọn</button> </div> <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs"> <div class="lg:col-span-5 space-y-2"> <div class="font-mono font-bold text-amber-400 uppercase text-[11px]">Danh sách mua đồ nghề tự học</div> ${BENCH_COMPANION.kitItems.map(it => `
            <div class="p-3 rounded-xl bg-cad-bg border border-cad-border space-y-0.5"> <div class="flex items-center justify-between gap-2"> <span class="font-bold text-white">${escapeHtml(it.name)}</span> <span class="font-mono font-bold text-emerald-400 shrink-0">${escapeHtml(it.cost)}</span> </div> <p class="text-slate-400 leading-relaxed">${escapeHtml(it.note)}</p> </div> `).join('')}
        </div> <div class="lg:col-span-7 space-y-2"> <div class="font-mono font-bold text-sky-400 uppercase text-[11px]">6 Bài Thực hành tay ngoài đời thật (+30 XP/bài)</div> ${BENCH_COMPANION.labs.map(lab => {
            const done = !!appState.completedBenchLabs?.[lab.id];
            return `
              <label class="flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                done ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300 hover:border-slate-500'
              }"> <input type="checkbox" class="bench-lab-cb mt-0.5 accent-emerald-500 w-4 h-4 shrink-0" data-bench-id="${lab.id}" ${done ? 'checked' : ''} /> <div> <div class="flex items-center gap-2"> <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cad-panel border border-cad-border text-amber-300">${escapeHtml(lab.track)}</span> <span class="font-bold text-white">${escapeHtml(lab.title)}</span> </div> <p class="text-slate-400 mt-1 leading-relaxed">${escapeHtml(lab.desc)}</p> </div> </label> `;
          }).join('')}
        </div> </div> </div> `;
}

function renderOnboardingHtml() {
  return `
    <div id="onboarding-panel" class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[11px] font-mono uppercase tracking-wider text-sky-400">Định vị trình độ đầu vào (60 giây)</span> <h3 class="text-base font-bold text-white mt-0.5">Chọn câu trả lời sát nhất để App mở đúng điểm xuất phát cho bạn</h3> </div> <button type="button" id="btn-skip-onboarding" class="min-h-[40px] px-3 py-2 rounded-lg border border-cad-border bg-cad-bg text-xs text-slate-300 hover:text-white font-semibold">Bỏ qua (Bắt đầu từ Cấp 0 — Mất gốc)</button> </div> <div class="grid grid-cols-1 md:grid-cols-2 gap-3"> ${ONBOARDING_QUESTIONS.map((q, qi) => `
          <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-2"> <div class="text-xs font-semibold text-white"><span class="font-mono text-sky-400 mr-1">${qi + 1}.</span>${escapeHtml(q.q)}</div> <div class="space-y-1.5"> ${q.options.map((opt, oi) => {
                const picked = onboardingAnswers[q.id] === opt.score && onboardingAnswers[`${q.id}_idx`] === oi;
                return `
                  <button type="button" data-ob-q="${q.id}" data-ob-score="${opt.score}" data-ob-idx="${oi}"
                    class="ob-opt-btn w-full text-left px-3 py-2 rounded-lg border text-xs transition ${
                      picked ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold' : 'bg-cad-panel border-cad-border text-slate-300 hover:border-slate-500'
                    }"> ${escapeHtml(opt.label)}
                  </button> `;
              }).join('')}
            </div> </div> `).join('')}
      </div> <div class="flex flex-wrap items-center justify-between gap-3 pt-1"> <span class="text-xs text-slate-400">Mất gốc hoàn toàn sẽ được đưa thẳng vào Cấp 0 với Chế độ Tập trung siêu gọn!</span> <button type="button" id="btn-apply-onboarding" class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition"> Xác nhận &amp; Mở Lộ trình phù hợp
        </button> </div> </div> `;
}

function bindRoadmapEvents(activeStage) {
  const sec = document.getElementById('view-curriculum');
  if (!sec) return;

  sec.querySelector('#btn-continue-next')?.addEventListener('click', e => {
    appState.activeTrackId = e.currentTarget.dataset.recTrack;
    appState.activeStageId = e.currentTarget.dataset.recStage;
    saveState();
    renderRoadmapView();
    document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth' });
  });

  sec.querySelector('#btn-open-sandbox-hero')?.addEventListener('click', () => {
    switchView('schematic', 'mode:sandbox');
  });

  sec.querySelector('#btn-toggle-onboarding')?.addEventListener('click', () => {
    showOnboardingPanel = !showOnboardingPanel;
    renderRoadmapView();
  });

  sec.querySelector('#btn-toggle-focus')?.addEventListener('click', () => {
    appState.focusMode = !appState.focusMode;
    saveState();
    renderRoadmapView();
  });

  sec.querySelector('#btn-toggle-plan')?.addEventListener('click', () => {
    showPlanPanel = !showPlanPanel;
    renderRoadmapView();
  });
  sec.querySelector('#btn-close-plan')?.addEventListener('click', () => {
    showPlanPanel = false;
    renderRoadmapView();
  });
  sec.querySelectorAll('.plan-jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.planTrack;
      const gate = getTrackMasteryStatus(tid, CURRICULUM_STAGES);
      if (!gate.unlocked) {
        showToast(`Chế độ Kỷ luật đang bật: cần ≥ 60% cấp trước (hiện ${gate.prevPct}%)${gate.milestoneHint || ''} — hoặc tắt "Kỷ luật mở cấp"!`, 'warn');
        return;
      }
      appState.focusMode = false;
      appState.activeTrackId = tid;
      const first = CURRICULUM_STAGES.find(s => s.trackId === tid);
      if (first) appState.activeStageId = first.id;
      showPlanPanel = false;
      saveState();
      renderRoadmapView();
      document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  ['#btn-prev-stage', '#btn-next-stage'].forEach(sel => {
    sec.querySelector(sel)?.addEventListener('click', e => {
      const trId = e.currentTarget.dataset.trId;
      const stId = e.currentTarget.dataset.stId;
      const gate = getTrackMasteryStatus(trId, CURRICULUM_STAGES);
      if (!gate.unlocked) {
        showToast(`Chế độ Kỷ luật đang bật: cần ≥ 60% cấp trước (hiện ${gate.prevPct}%)${gate.milestoneHint || ''} để sang cấp tiếp theo!`, 'warn');
        return;
      }
      if (['track-3', 'track-4'].includes(trId)) appState.focusMode = false;
      appState.activeTrackId = trId;
      appState.activeStageId = stId;
      saveState();
      renderRoadmapView();
      document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  sec.querySelector('#btn-toggle-postmortem')?.addEventListener('click', () => {
    showPostMortemPanel = !showPostMortemPanel;
    if (showPostMortemPanel) { showPlanPanel = false; showBenchPanel = false; }
    renderRoadmapView();
  });

  sec.querySelectorAll('.project-path-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const pill = e.target.closest('.pp-stage-pill');
      if (pill) {
        e.stopPropagation();
        const st = CURRICULUM_STAGES.find(s => s.num === pill.dataset.ppStage);
        if (st) {
          appState.activeTrackId = st.trackId;
          appState.activeStageId = st.id;
          saveState();
          renderRoadmapView();
          document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      const pid = btn.dataset.projectPath;
      activeProjectPathId = activeProjectPathId === pid ? null : pid;
      renderRoadmapView();
    });
  });

  sec.querySelectorAll('.pm-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.pmId;
      const picked = Number(btn.dataset.pmOpt);
      const rawItem = POSTMORTEM_CASES.find(c => c.id === cid);
      const item = getShuffledPostMortem(rawItem);
      if (!item) return;
      const fb = sec.querySelector(`#pm-fb-${cid}`);
      const ok = picked === item.answer;
      if (ok) {
        if (!appState.solvedPostMortems) appState.solvedPostMortems = {};
        if (!appState.solvedPostMortems[cid]) {
          appState.solvedPostMortems[cid] = true;
          /* XP is computed dynamically in computeGlobalStats() */
          saveState();
          showToast(`Chẩn đoán chính xác ${item.code}! (+25 XP)`, 'success');
        }
      } else {
        showToast('Chưa đúng nguyên nhân gốc — đọc kỹ dấu hiệu đo DMM/Scope rồi thử lại!', 'warn');
      }
      if (fb) {
        fb.classList.remove('hidden');
        fb.className = `p-3 rounded-xl border text-xs leading-relaxed ${ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/10 border-rose-500/40 text-rose-200'}`;
        fb.innerHTML = ok
          ? `<strong>Chính xác (Nguyên nhân gốc &amp; Cách phòng tránh):</strong> ${escapeHtml(item.rootCause)}`
          : `<strong>Chưa chính xác:</strong> Kiểm tra lại hiện tượng vật lý và phép đo thực tế ở trên rồi chọn lại.`;
      }
      if (ok) renderRoadmapView();
    });
  });

  sec.querySelector('#btn-toggle-bench')?.addEventListener('click', () => {
    showBenchPanel = !showBenchPanel;
    renderRoadmapView();
  });
  sec.querySelector('#btn-close-bench')?.addEventListener('click', () => {
    showBenchPanel = false;
    renderRoadmapView();
  });

  sec.querySelectorAll('.bench-lab-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      if (!appState.completedBenchLabs) appState.completedBenchLabs = {};
      appState.completedBenchLabs[cb.dataset.benchId] = cb.checked;
      saveState();
      if (cb.checked) showToast('Hoàn thành thí nghiệm thực hành ngoài đời thật! (+30 XP)', 'success');
      renderRoadmapView();
    });
  });

  sec.querySelector('#btn-skip-onboarding')?.addEventListener('click', () => {
    appState.onboardingDone = true;
    appState.activeTrackId = 'track-0';
    appState.activeStageId = 'stage-0a';
    appState.focusMode = true;
    showOnboardingPanel = false;
    saveState();
    renderRoadmapView();
  });

  sec.querySelectorAll('.ob-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      onboardingAnswers[btn.dataset.obQ] = Number(btn.dataset.obScore);
      onboardingAnswers[`${btn.dataset.obQ}_idx`] = Number(btn.dataset.obIdx);
      renderRoadmapView();
    });
  });

  sec.querySelector('#btn-apply-onboarding')?.addEventListener('click', () => {
    const total = ONBOARDING_QUESTIONS.reduce((a, q) => a + (Number(onboardingAnswers[q.id]) || 0), 0);
    let recTrack = 'track-0', recStage = 'stage-0a', lvl = 'zero', focus = true;
    let msg = 'Bắt đầu từ Cấp 0: Phá băng Mất gốc (đã bật Chế độ Tập trung gọn nhẹ)!';
    if (total >= 7) {
      recTrack = 'track-4'; recStage = 'stage-15'; lvl = 'mid'; focus = false;
      msg = 'Nền tảng vững! Mở thẳng Cấp 4: PCB 4–6L, SI/PI & Thiết kế Hệ thống.';
    } else if (total >= 5) {
      recTrack = 'track-3'; recStage = 'stage-10'; lvl = 'junior'; focus = false;
      msg = 'Gợi ý bắt đầu từ Cấp 3: Nguồn xung Buck, Analog, Pin & Bring-up!';
    } else if (total >= 3) {
      recTrack = 'track-2'; recStage = 'stage-5'; lvl = 'beginner'; focus = false;
      msg = 'Gợi ý bắt đầu từ Cấp 2: Thiết kế Mạch & Altium 2 Lớp!';
    } else if (total >= 1) {
      recTrack = 'track-1'; recStage = 'stage-1'; lvl = 'beginner'; focus = true;
      msg = 'Gợi ý bắt đầu từ Cấp 1: Nền tảng Điện tử chuẩn bài bản!';
    }
    appState.onboardingDone = true;
    appState.userLevel = lvl;
    appState.focusMode = focus;
    appState.activeTrackId = recTrack;
    appState.activeStageId = recStage;
    showOnboardingPanel = false;
    saveState();
    renderRoadmapView();
    showToast(msg, 'success');
  });

  sec.querySelectorAll('.plan-pace-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activePlanPace = btn.dataset.planPace;
      renderRoadmapView();
    });
  });

  sec.querySelector('#btn-toggle-mastery')?.addEventListener('click', () => {
    appState.masteryMode = !appState.masteryMode;
    saveState();
    renderRoadmapView();
    showToast(appState.masteryMode ? 'Đã bật Kỷ luật mở cấp (cần ≥ 60% cấp trước + mốc thực hành)!' : 'Đã tắt Kỷ luật mở cấp — tự do truy cập mọi cấp độ.', 'info');
  });

  sec.querySelectorAll('.track-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.trackId;
      const gate = getTrackMasteryStatus(targetId, CURRICULUM_STAGES);
      if (!gate.unlocked) {
        showToast(`Chế độ Kỷ luật đang bật: cần ≥ 60% cấp trước (hiện ${gate.prevPct}%)${gate.milestoneHint || ''} — hoặc tắt "Kỷ luật mở cấp"!`, 'warn');
        return;
      }
      appState.activeTrackId = targetId;
      const first = CURRICULUM_STAGES.find(s => s.trackId === appState.activeTrackId);
      if (first) appState.activeStageId = first.id;
      saveState();
      renderRoadmapView();
    });
  });

  sec.querySelectorAll('.stage-select-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.activeStageId = btn.dataset.stageId;
      saveState();
      renderRoadmapView();
    });
  });

  sec.querySelectorAll('.stage-step-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      appState.completedSteps[cb.dataset.stepId] = cb.checked;
      saveState();
      if (cb.checked) showToast('Hoàn thành mục thực hành! (+15 XP)', 'success');
      renderRoadmapView();
    });
  });

  sec.querySelectorAll('.capstone-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      appState.completedCapstones[cb.dataset.capId] = cb.checked;
      saveState();
      if (cb.checked) showToast('Đã nghiệm thu tiêu chí Dự án Capstone! (+25 XP)', 'success');
      renderRoadmapView();
    });
  });

  sec.querySelectorAll('.btn-zoom-diagram').forEach(btn => {
    btn.addEventListener('click', () => openDiagramLightbox(btn.dataset.zoomDiagram));
  });

  const rmDrawer = sec.querySelector('#roadmap-drawer-sheet');
  sec.querySelector('#btn-open-roadmap-drawer')?.addEventListener('click', () => rmDrawer?.classList.remove('hidden'));
  sec.querySelector('#btn-close-roadmap-drawer')?.addEventListener('click', () => rmDrawer?.classList.add('hidden'));
  rmDrawer?.addEventListener('click', e => { if (e.target === rmDrawer) rmDrawer.classList.add('hidden'); });
  sec.querySelectorAll('.drawer-stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const trId = btn.dataset.drawerTrack;
      const gate = getTrackMasteryStatus(trId, CURRICULUM_STAGES);
      if (!gate.unlocked) {
        showToast(`Chế độ Kỷ luật đang bật: cần ≥ 60% cấp trước (hiện ${gate.prevPct}%)!`, 'warn');
        return;
      }
      appState.focusMode = false;
      appState.activeTrackId = trId;
      appState.activeStageId = btn.dataset.drawerStage;
      saveState();
      renderRoadmapView();
      document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  sec.querySelector('#stage-deep-link')?.addEventListener('click', e => {
    const btn = e.currentTarget;
    switchView(btn.dataset.targetView, btn.dataset.targetSub || null);
  });

  sec.querySelectorAll('.stage-check-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.checkIdx);
      const fb = sec.querySelector('#stage-check-feedback');
      if (idx === activeStage.check.answer) {
        const firstTime = !appState.solvedStageChecks[activeStage.id];
        appState.solvedStageChecks[activeStage.id] = true;
        saveState();
        if (firstTime) showToast(`Chính xác! Chốt chặng ${activeStage.num} (+30 XP)`, 'success');
        renderRoadmapView();
      } else {
        btn.classList.add('border-rose-500', 'bg-rose-500/15');
        if (fb) {
          fb.classList.remove('hidden');
          fb.className = 'text-xs leading-relaxed text-rose-300';
          fb.textContent = 'Chưa chính xác — hãy đọc lại mục "Hiểu trực quan" & Kinh nghiệm Kỹ sư rồi thử lại nhé!';
        }
      }
    });
  });

  // v15.5: Anti-Overload Hub Drawer toggles
  sec.querySelector('#btn-hub-capstone')?.addEventListener('click', () => {
    activeHubDrawer = activeHubDrawer === 'capstone' ? 'none' : 'capstone';
    renderRoadmapView();
  });
  sec.querySelector('#btn-hub-paths')?.addEventListener('click', () => {
    activeHubDrawer = activeHubDrawer === 'paths' ? 'none' : 'paths';
    renderRoadmapView();
  });

  // v14.5: Daily 3-Minute Routine events
  sec.querySelector('#btn-daily-stage')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    appState.activeTrackId = btn.dataset.trackId;
    appState.activeStageId = btn.dataset.stageId;
    markDailyTaskDone('stage');
    saveState();
    renderRoadmapView();
    document.getElementById('stage-workspace-anchor')?.scrollIntoView({ behavior: 'smooth' });
  });
  sec.querySelector('#btn-daily-flashcards')?.addEventListener('click', () => {
    markDailyTaskDone('flashcards');
    saveState();
    switchView('quiz', 'mode:flashcards');
  });
  sec.querySelector('#btn-daily-postmortem')?.addEventListener('click', () => {
    markDailyTaskDone('postmortem');
    showPostMortemPanel = true;
    saveState();
    renderRoadmapView();
    document.getElementById('postmortem-lab-panel')?.scrollIntoView({ behavior: 'smooth' });
  });
  sec.querySelectorAll('.daily-check-toggle').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      toggleDailyTaskDone(btn.dataset.dailyKey);
      renderRoadmapView();
    });
  });

  // v14.5: End-to-End Capstone Flow events
  sec.querySelectorAll('.capstone-step-go').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetView = btn.dataset.capView;
      const targetSub = btn.dataset.capSub || null;
      if (targetView === 'profile') {
        document.getElementById('btn-open-profile-modal')?.click();
      } else {
        switchView(targetView, targetSub);
      }
    });
  });
  sec.querySelectorAll('.capstone-step-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      if (!appState.capstoneFlowSteps) appState.capstoneFlowSteps = {};
      appState.capstoneFlowSteps[cb.dataset.capStepId] = cb.checked;
      const st = getCapstoneFlowStatus(appState);
      if (st.isCertified) {
        appState.capstoneFlowSteps['cap-step-4'] = true;
        showToast('Chúc mừng! Đã mở khóa Chứng chỉ Mini Dự án trong Hồ sơ Kỹ sư!', 'success');
      }
      saveState();
      renderRoadmapView();
    });
  });
}

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function markDailyTaskDone(taskKey) {
  const today = getTodayKey();
  if (!appState.dailyRoutineDone) appState.dailyRoutineDone = {};
  if (!appState.dailyRoutineDone[today]) appState.dailyRoutineDone[today] = {};
  appState.dailyRoutineDone[today][taskKey] = true;
}

function toggleDailyTaskDone(taskKey) {
  const today = getTodayKey();
  if (!appState.dailyRoutineDone) appState.dailyRoutineDone = {};
  if (!appState.dailyRoutineDone[today]) appState.dailyRoutineDone[today] = {};
  const nextVal = !appState.dailyRoutineDone[today][taskKey];
  appState.dailyRoutineDone[today][taskKey] = nextVal;
  const doneCount = ['stage', 'flashcards', 'postmortem'].filter(k => appState.dailyRoutineDone[today][k]).length;
  saveState();
  if (doneCount === 3) {
    showToast('Tuyệt vời! Bạn đã hoàn thành Lộ trình Ôn tập 3 phút hôm nay!', 'success');
  }
}

function renderDailyRoutineHtml(nextRec) {
  const today = getTodayKey();
  const doneMap = appState.dailyRoutineDone?.[today] || {};
  const srsDue = getSrsDueIds().length;
  const flashCount = srsDue > 0 ? Math.min(5, srsDue) : 5;
  const nextPm = POSTMORTEM_CASES.find(c => !appState.solvedPostMortems?.[c.id]) || POSTMORTEM_CASES[0];
  const stageDone = !!doneMap.stage;
  const flashDone = !!doneMap.flashcards;
  const pmDone = !!doneMap.postmortem || !!appState.solvedPostMortems?.[nextPm.id];
  const totalDone = [stageDone, flashDone, pmDone].filter(Boolean).length;

  return `
    <div id="daily-routine-card" class="rounded-xl border border-emerald-500/35 bg-cad-panel p-3.5 sm:p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase">Ôn tập 3 phút / ngày</span>
          <h2 class="text-xs sm:text-sm font-bold text-white">Nhiệm vụ Hôm nay • Giữ chuỗi ${appState.studyStreakDays || 1} ngày</h2>
        </div>
        <span class="text-xs font-mono font-bold tabular-nums ${totalDone === 3 ? 'text-emerald-400' : 'text-amber-300'}">${totalDone}/3 nhiệm vụ</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div class="p-2.5 rounded-xl border ${stageDone ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-cad-bg border-cad-border'} flex items-center justify-between gap-2">
          <button type="button" id="btn-daily-stage" data-track-id="${nextRec.trackId}" data-stage-id="${nextRec.id}" class="min-h-[40px] flex-1 text-left">
            <div class="text-[10px] font-mono text-amber-400 uppercase font-bold">1. Chặng đang học</div>
            <div class="text-xs font-semibold text-white truncate">Chặng ${nextRec.num}: ${escapeHtml(nextRec.title)}</div>
          </button>
          <button type="button" data-daily-key="stage" class="daily-check-toggle min-w-[36px] min-h-[36px] rounded-lg border font-mono text-xs font-bold ${stageDone ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel border-cad-border text-slate-400'}" aria-label="Đánh dấu xong chặng">${stageDone ? '✓' : '○'}</button>
        </div>
        <div class="p-2.5 rounded-xl border ${flashDone ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-cad-bg border-cad-border'} flex items-center justify-between gap-2">
          <button type="button" id="btn-daily-flashcards" class="min-h-[40px] flex-1 text-left">
            <div class="text-[10px] font-mono text-sky-400 uppercase font-bold">2. Flashcards SRS</div>
            <div class="text-xs font-semibold text-white truncate">Ôn ${flashCount} thẻ đến hạn hôm nay</div>
          </button>
          <button type="button" data-daily-key="flashcards" class="daily-check-toggle min-w-[36px] min-h-[36px] rounded-lg border font-mono text-xs font-bold ${flashDone ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel border-cad-border text-slate-400'}" aria-label="Đánh dấu xong Flashcards">${flashDone ? '✓' : '○'}</button>
        </div>
        <div class="p-2.5 rounded-xl border ${pmDone ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-cad-bg border-cad-border'} flex items-center justify-between gap-2">
          <button type="button" id="btn-daily-postmortem" class="min-h-[40px] flex-1 text-left">
            <div class="text-[10px] font-mono text-rose-400 uppercase font-bold">3. Ca Chết mạch</div>
            <div class="text-xs font-semibold text-white truncate">${escapeHtml(nextPm.code)}: ${escapeHtml(nextPm.title)}</div>
          </button>
          <button type="button" data-daily-key="postmortem" class="daily-check-toggle min-w-[36px] min-h-[36px] rounded-lg border font-mono text-xs font-bold ${pmDone ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel border-cad-border text-slate-400'}" aria-label="Đánh dấu xong Ca Chết mạch">${pmDone ? '✓' : '○'}</button>
        </div>
      </div>
    </div>`;
}

function renderCapstoneFlowHtml() {
  const status = getCapstoneFlowStatus(appState);
  return `
    <div id="capstone-flow-card" class="rounded-xl border ${status.isCertified ? 'border-amber-400/70 bg-amber-500/10' : 'border-sky-500/35 bg-cad-panel'} p-3.5 sm:p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/45 text-sky-300 font-mono text-[10px] font-bold uppercase">${escapeHtml(CAPSTONE_FLOW.badge)}</span>
            ${status.isCertified ? '<span class="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-[10px] font-bold">★ ĐÃ MỞ KHÓA CHỨNG CHỈ</span>' : ''}
          </div>
          <h2 class="text-xs sm:text-sm font-bold text-white mt-1">${escapeHtml(CAPSTONE_FLOW.title)}</h2>
        </div>
        <span class="text-xs font-mono font-bold tabular-nums text-sky-300">${status.completedCount}/${status.total} bước (${status.pct}%)</span>
      </div>
      <div class="flex overflow-x-auto snap-x no-scrollbar gap-2 pb-0.5 lg:grid lg:grid-cols-4 lg:overflow-visible">
        ${CAPSTONE_FLOW.steps.map(st => {
          const done = !!status.stepsDone[st.id];
          return `
            <div class="min-w-[220px] shrink-0 snap-start lg:min-w-0 p-3 rounded-xl border ${done ? 'bg-emerald-500/10 border-emerald-500/45' : 'bg-cad-bg border-cad-border'} flex flex-col justify-between gap-2">
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-[10px] font-bold ${done ? 'text-emerald-300' : 'text-amber-400'} uppercase">${escapeHtml(st.num)}</span>
                  <label class="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 cursor-pointer">
                    <input type="checkbox" class="capstone-step-cb accent-emerald-500 w-3.5 h-3.5" data-cap-step-id="${st.id}" ${done ? 'checked' : ''} />
                    <span>${done ? 'Xong' : 'Tick'}</span>
                  </label>
                </div>
                <div class="text-xs font-bold text-white leading-snug">${escapeHtml(st.title)}</div>
                <p class="text-[11px] text-slate-400 leading-relaxed line-clamp-2">${escapeHtml(st.detail)}</p>
              </div>
              <button type="button" class="capstone-step-go min-h-[36px] w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition ${
                done ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30' : 'bg-cad-elevated border-cad-border text-sky-300 hover:border-sky-400'
              }" data-cap-view="${st.view}" data-cap-sub="${escapeHtml(st.sub)}">${escapeHtml(st.cta)} →</button>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}


function renderPostMortemLabHtml() {
  return `
    <div id="postmortem-lab-panel" class="rounded-xl border border-rose-500/40 bg-cad-panel p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-rose-400">Post-Mortem Lab • 6 Ca Chết mạch Thực tế Xưởng &amp; Phòng Lab</div>
          <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">Chẩn đoán Sự cố Mạch thật bằng DMM &amp; Oscilloscope</h3>
        </div>
        <span class="text-xs font-mono text-emerald-400 font-bold">+25 XP / Ca</span>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        ${POSTMORTEM_CASES.map(rawC => {
          const c = getShuffledPostMortem(rawC);
          const solved = !!appState.solvedPostMortems?.[c.id];
          return `
            <div class="p-3.5 rounded-xl bg-cad-bg border ${solved ? 'border-emerald-500/45' : 'border-cad-border'} space-y-2.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono font-bold text-rose-400">${c.code} • ${escapeHtml(c.track)}</span>
                ${solved ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">Đã chẩn đoán</span>' : ''}
              </div>
              <div class="font-bold text-sm text-white leading-snug">${escapeHtml(c.title)}</div>
              <div class="text-slate-300 leading-relaxed"><strong class="text-amber-300">Hiện tượng:</strong> ${escapeHtml(c.symptom)}</div>
              <div class="p-2 rounded-lg bg-cad-panel border border-cad-border font-mono text-[11px] text-sky-300"><strong>Đo thực tế:</strong> ${escapeHtml(c.measure)}</div>
              <div class="space-y-1.5">
                ${c.options.map((opt, idx) => `
                  <button type="button" data-pm-id="${c.id}" data-pm-opt="${idx}" class="pm-opt-btn w-full min-h-[42px] text-left px-3 py-2 rounded-lg border transition ${
                    solved && idx === c.answer
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 font-semibold'
                      : 'bg-cad-panel border-cad-border hover:border-sky-400 text-slate-200'
                  }"><span class="font-mono font-bold text-amber-400 mr-1.5">${String.fromCharCode(65 + idx)}.</span>${escapeHtml(opt)}</button>
                `).join('')}
              </div>
              <div id="pm-fb-${c.id}" class="${solved ? '' : 'hidden'} p-3 rounded-xl border bg-emerald-500/10 border-emerald-500/40 text-emerald-200 leading-relaxed">
                ${solved ? `<strong>Nguyên nhân gốc &amp; Cách phòng tránh:</strong> ${escapeHtml(c.rootCause)}` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}
