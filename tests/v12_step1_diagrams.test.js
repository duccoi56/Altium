import { describe, it, expect } from 'vitest';
import {
  TECH_DIAGRAMS,
  DIAGRAM_GROUPS,
  STAGE_DIAGRAM_MAP,
  THEORY_DIAGRAM_MAP,
  getStageDiagram,
  getTheoryDiagram,
  renderTechDiagramCard
} from '../src/js/components/tech_diagrams.js';
import { CURRICULUM_STAGES } from '../src/js/data/roadmap.js';
import { BASICS_TOPICS } from '../src/js/data/theory.js';

describe('v12.0 Step 1: Technical Vector Diagrams & Visual Defect Atlas', () => {
  it('contains exactly 18 precision CAD vector SVG diagrams across 4 groups', () => {
    const all = Object.values(TECH_DIAGRAMS);
    expect(all.length).toBe(18);
    expect(DIAGRAM_GROUPS.map(g => g.id)).toEqual(['all', 'basics', 'layout', 'defects', 'system']);

    const counts = { basics: 0, layout: 0, defects: 0, system: 0 };
    for (const d of all) {
      expect(counts[d.group]).not.toBeUndefined();
      counts[d.group] += 1;
      expect(d.title.length).toBeGreaterThan(8);
      expect(d.subtitle.length).toBeGreaterThan(8);
      expect(d.takeaway.length).toBeGreaterThan(15);
      expect(d.svg).toContain('<svg viewBox="0 0 640 230"');
      expect(d.svg).toContain('</svg>');
      expect(d.svg).not.toContain('undefined');
      expect(d.svg).not.toContain('NaN');
    }
    expect(counts).toEqual({ basics: 5, layout: 6, defects: 4, system: 3 });
  });

  it('maps every one of the 30 curriculum stages to a valid diagram', () => {
    expect(CURRICULUM_STAGES.length).toBe(30);
    for (const st of CURRICULUM_STAGES) {
      const diag = getStageDiagram(st.num);
      expect(diag, `Missing diagram for stage ${st.num}`).toBeTruthy();
      expect(TECH_DIAGRAMS[STAGE_DIAGRAM_MAP[st.num]]).toBe(diag);
    }
  });

  it('maps every one of the 10 BASICS_TOPICS to a valid diagram', () => {
    expect(BASICS_TOPICS.length).toBe(16);
    for (const topic of BASICS_TOPICS) {
      const diag = getTheoryDiagram(topic.id);
      expect(diag, `Missing diagram for topic ${topic.id}`).toBeTruthy();
      expect(TECH_DIAGRAMS[THEORY_DIAGRAM_MAP[topic.id]]).toBe(diag);
    }
  });

  it('renders figure card HTML with zoom trigger and takeaway', () => {
    const html = renderTechDiagramCard(TECH_DIAGRAMS.buck_hotloop);
    expect(html).toContain('<figure');
    expect(html).toContain('data-zoom-diagram="buck_hotloop"');
    expect(html).toContain('btn-zoom-diagram');
    expect(html).toContain('Điểm cốt lõi');
    expect(renderTechDiagramCard(null)).toBe('');
  });
});
