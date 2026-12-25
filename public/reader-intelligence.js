// Read-only, on-demand insights. No passage text, remote calls or duplicate history.
(() => {
  'use strict';
  const key = 'msg-local-insight-permissions-v1';
  const labels = {
    pace: 'Selected WPM and mode',
    activity: 'Document title and playback status',
    position: 'Word position and selection size',
    training: 'Training results and self-rated comprehension'
  };
  function permissions() {
    try {
      return {pace:true, ...JSON.parse(localStorage.getItem(key))};
    } catch { return {}; }
  }
  function settings() {
    const prefs = permissions();
    return `<details><summary>What Beth / Mark can know for local reading insights</summary>
      <p>Applies to private insights in Ask, Chat and Symposium in this browser. These answers stay on this device. Other AI requests and sharing have separate controls.</p>
      ${Object.entries(labels).map(([id,label]) => `<label class="unified-settings-sync-toggle">
        <span>${label}</span><input type="checkbox" data-insight="${id}" ${prefs[id] === true ? 'checked' : ''}></label>`).join('')}
      <small role="status" data-insight-status></small></details>`;
  }
  document.addEventListener('change', ({target}) => {
    const id = target.dataset?.insight;
    if (!Object.hasOwn(labels,id)) return;
    const status = target.closest('details').querySelector('[data-insight-status]');
    try {
      localStorage.setItem(key, JSON.stringify({...permissions(), [id]:target.checked}));
      status.textContent = 'Saved in this browser.';
    } catch {
      target.checked = permissions()[id] === true;
      status.textContent = 'Unable to save this choice.';
    }
  });
  function snapshot() {
    const p = permissions(), result = {};
    const s = typeof state === 'undefined' ? {} : state;
    if (p.pace === true) {
      const speed = document.querySelector('#speed')?.value ?? s.wpm;
      if (Number(speed)>0) result.wpm = Number(speed);
      result.mode = document.querySelector('#mode-select')?.selectedOptions[0]?.textContent || s.renderedMode;
    }
    if (s.documentId && s.currentText) {
      if (p.activity === true) {
        result.title = s.title || 'Untitled';
        result.playing = typeof isReaderRunning === 'function' && isReaderRunning();
      }
      if (p.position === true) {
        if (Number.isInteger(s.index) && s.index >= 0) result.word = s.index+1;
        const sel = s.markSelection || s.markPersistentSelection;
        if (sel?.endIndex > sel?.startIndex) result.selected = sel.endIndex-sel.startIndex;
      }
    }
    if (p.training === true) {
      const progress = window.MarkSetGoTrainingLab?.getProgress();
      result.tests = (progress?.assessments || []).filter(a => a?.wpm>0 &&
        Number.isFinite(a.comprehension) && a.comprehension>=0 && a.comprehension<=100)
        .map(({wpm, comprehension, mode, source}) => ({
          wpm, comprehension, mode: p.pace === true ? mode : undefined,
          timed: source === 'timed', effective: Math.round(wpm*comprehension/100)
        }));
    }
    return result;
  }
  const enable = name => `Enable “${labels[name]}” in My Settings for this insight.`;
  function summary(s = snapshot()) {
    const latest = s.tests?.[0];
    return [
      s.title && `“${s.title}” is ${s.playing?'playing':'paused'}.`,
      s.wpm && `Selected pace: ${s.wpm} WPM (not measured speed).`,
      s.mode && `Mode: ${s.mode}.`,
      s.word && `Word ${s.word}.`,
      s.selected && `${s.selected} words selected.`,
      latest && `Latest ${latest.timed?'timed':'manual'} assessment: ${latest.wpm} WPM, ${latest.comprehension}% self-rated comprehension.`
    ].filter(Boolean).join(' ') || 'No reading details available. Check My Settings or open a document.';
  }
  function answer(question) {
    const q = String(question).trim().toLowerCase();
    const s = snapshot();
    if (/^(what('s| is) my (current |selected )?(wpm|reading speed|pace)|how fast am i reading)\b/.test(q))
      return s.wpm ? `Your selected pace is ${s.wpm} WPM. Use Training Lab to measure your speed.` : permissions().pace ? 'No pace is set.' : enable('pace');
    if (/^(what do you know about my reading|what am i reading|my reading insights|where am i in (my|this) book)\b/.test(q)) return summary(s);
    const practice = /^what should i (practice|practise|work on)\b/.test(q);
    const trend = /^(am i improving|how (am i doing|has my reading improved))\b/.test(q);
    const best = /^(what|which) (reading )?mode (works best|is best) for me\b/.test(q);
    if (!practice && !trend && !best) return '';
    if (!s.tests) return enable('training');
    const timed = s.tests.filter(t => t.timed);
    const [last, prior] = timed;
    if (!last) return 'Start with a timed baseline in Training Lab using a familiar passage.';
    if (practice) return last.comprehension < 85
      ? `You rated comprehension at ${last.comprehension}%. Try Active Recall at a slower pace and retest.`
      : `You rated comprehension at ${last.comprehension}%. Try Speed Bursts and retest on a similar passage.`;
    if (trend) {
      if (!prior) return 'Complete a second timed assessment to compare your results.';
      const delta = last.effective-prior.effective;
      return `Your last two timed scores went from ${prior.effective} to ${last.effective} (${delta>0?'+':''}${delta}). This is WPM weighted by self-rated comprehension. Passage difficulty can affect the comparison.`;
    }
    if (!permissions().pace) return enable('pace');
    const modes = new Map();
    for (const t of timed) if (t.mode) {
      const scores = modes.get(t.mode) || [];
      scores.push(t.effective);
      modes.set(t.mode,scores);
    }
    const ranked = [...modes].filter(([,scores]) => scores.length>=2)
      .map(([mode,scores]) => ({mode, count:scores.length, mean:Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)}))
      .sort((a,b)=>b.mean-a.mean);
    if (ranked.length<2) return 'Try at least two timed assessments each in two different modes on comparable passages.';
    return 'Average WPM weighted by self-rated comprehension, highest first: ' +
      ranked.map(r=>`${r.mode} ${r.mean} (${r.count} runs)`).join(', ') + '.';
  }
  window.MSGReaderIntelligence = Object.freeze({snapshot,summary,answer,settings});
})();
