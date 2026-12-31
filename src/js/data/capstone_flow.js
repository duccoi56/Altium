// v14.5: End-to-End Capstone Flow (Mạch Nguồn 12V -> 3.3V cho ESP32)

export const CAPSTONE_FLOW = {
  id: 'cap-esp32-psu',
  title: 'Mạch Nguồn 12V → 3.3V cho ESP32',
  badge: 'Thực hành Liên hoàn • 4 Bước',
  certTitle: 'Chứng chỉ Mini Dự án: Nguồn 12V→3.3V ESP32',
  desc: 'Đi trọn quy trình kỹ sư phần cứng thực tế qua 4 Tab: Tính toán nhiệt & cỡ dây → Đọc Datasheet & Kiểm tra mạch sống → Đi dây 0 lỗi DRC & Xuất Gerber → Nhận Chứng chỉ trong Hồ sơ.',
  steps: [
    {
      id: 'cap-step-1',
      num: 'Bước 1',
      title: 'Tính thông số Nguồn & Cỡ dây',
      detail: 'Tính tổn hao nhiệt LDO/Buck 12V→3.3V (500 mA) và chọn độ rộng dây nguồn (tối thiểu IPC-2221 ~4.6 mil @ ΔT=10°C; khuyến nghị thực tế ≥ 25 mil để giảm sụt áp & nhiệt) ở Tab 4.',
      view: 'calculators',
      sub: 'tab:thermal',
      cta: 'Mở Tab 4 Tính toán'
    },
    {
      id: 'cap-step-2',
      num: 'Bước 2',
      title: 'Soi Datasheet & Mạch sống',
      detail: 'Kiểm tra thông số MP1584 / AMS1117 / ESP32-WROOM trong Datasheet Annotator và chạy thử mạch sống ở Tab 2.',
      view: 'schematic',
      sub: 'theory:datasheet',
      cta: 'Mở Tab 2 Datasheet'
    },
    {
      id: 'cap-step-3',
      num: 'Bước 3',
      title: 'Đi dây 0 lỗi DRC & Xuất Gerber',
      detail: 'Hoàn thiện layout mạch nguồn (Bài 1 hoặc Bài 3 Buck Hot Loop) đạt 0 lỗi DRC và xuất file Gerber ở Tab 3.',
      view: 'lab',
      sub: 'level:lvl-3',
      cta: 'Mở Tab 3 Lab PCB'
    },
    {
      id: 'cap-step-4',
      num: 'Bước 4',
      title: 'Mở khóa Chứng chỉ Mini Dự án',
      detail: 'Hoàn tất 3 bước trên để mở khóa Chứng chỉ Mini Dự án và lưu vĩnh viễn trong Hồ sơ Năng lực Kỹ sư.',
      view: 'profile',
      sub: '',
      cta: 'Xem Hồ sơ Kỹ sư'
    }
  ]
};

// Includes legacy IDs ('dc-1', 'bug-1') for backward compatibility with older saved states
const CAPSTONE_POWER_CHALLENGES = new Set(['dc-power-12to33', 'dc-adc-div', 'dc-led-12v', 'dc-mlcc-5v', 'dc-worst-case', 'dc-sys-spec', 'dc-1']);
const CAPSTONE_POWER_SCH_BUGS = new Set(['bug-1', 'sbug-1', 'sbug-2', 'sbug-3', 'sbug-4', 'sbug-6']);

export function getCapstoneFlowStatus(state = {}) {
  const manual = state.capstoneFlowSteps || {};
  const solvedDc = state.solvedDesignChallenges || {};
  const solvedSch = state.solvedSchBugs || {};
  const step1Done = !!manual['cap-step-1'] ||
    Object.entries(solvedDc).some(([id, ok]) => !!ok && CAPSTONE_POWER_CHALLENGES.has(id));
  const step2Done = !!manual['cap-step-2'] ||
    Object.entries(solvedSch).some(([id, ok]) => !!ok && CAPSTONE_POWER_SCH_BUGS.has(id));
  const lvl3Score = Number(state.completedLabLevels?.['lvl-3']);
  const lvl1Score = Number(state.completedLabLevels?.['lvl-1']);
  const step3Done = !!manual['cap-step-3'] ||
    (Number.isFinite(lvl3Score) && lvl3Score >= 80) ||
    (Number.isFinite(lvl1Score) && lvl1Score >= 80);
  const step4Done = step1Done && step2Done && step3Done;

  const map = {
    'cap-step-1': step1Done,
    'cap-step-2': step2Done,
    'cap-step-3': step3Done,
    'cap-step-4': step4Done
  };
  const completedCount = Object.values(map).filter(Boolean).length;
  return {
    stepsDone: map,
    completedCount,
    total: 4,
    pct: Math.round((completedCount / 4) * 100),
    isCertified: step4Done
  };
}
