(function () {
  const DATA = window.INTERVIEW_DATA;
  const STORAGE_KEY = 'tech_interview_lab_v2_state';

  const ROUNDS = [
    { id: 'oa', label: 'Round 1: Online Assessment', short: 'R1: OA' },
    { id: 'dsa', label: 'Round 2: DSA Lab', short: 'R2: DSA' },
    { id: 'lld', label: 'Round 3: LLD / Machine Coding', short: 'R3: LLD' },
    { id: 'hld', label: 'Round 4: High-Level Design', short: 'R4: HLD' },
    { id: 'bar', label: 'Round 5: Managerial & Bar Raiser', short: 'R5: Bar Raiser' }
  ];

  // Persistent State
  let state = loadState();
  let timerInterval = null;
  let timerSeconds = 45 * 60;
  let timerRunning = false;

  // Interactive Visualizer States
  let msHeights = [10, 6, 8, 5, 11, 9];
  let msSteps = [];
  let msStepIdx = 0;

  let swNums = [1, 3, 2, 3, 1, 3];
  let swK = 3;
  let swSteps = [];
  let swStepIdx = 0;

  // Blinkit LLD Simulator State
  let blinkitStore = {
    name: 'Dwarka Dark Store #14',
    items: [
      { sku: 'MILK-1L', name: 'Organic Milk 1L', price: 68, stock: 3 },
      { sku: 'BREAD-WW', name: 'Whole Wheat Bread', price: 55, stock: 2 },
      { sku: 'EGGS-6', name: 'Farm Eggs (6 pack)', price: 72, stock: 1 }
    ],
    riders: [
      { id: 'R-101', name: 'Aarav', distKm: 0.4, status: 'AVAILABLE' },
      { id: 'R-102', name: 'Vikram', distKm: 1.1, status: 'AVAILABLE' },
      { id: 'R-103', name: 'Meera', distKm: 0.7, status: 'BUSY' }
    ],
    orders: []
  };

  // Splitwise Simulator State
  let splitExpenses = [
    { desc: 'Team Dinner', paidBy: 'Alice', amount: 1200, mode: 'EQUAL', users: ['Alice', 'Bob', 'Charlie'] }
  ];

  // Rate Limiter Simulator State
  let rlState = { capacity: 5, refillPerSec: 1, tokens: 5, lastMs: Date.now(), logs: [] };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) {}
    return {
      expLevel: '3-6',
      onlyMyLevel: false,
      activeRound: 'oa',
      activeDsaId: 'dsa-visible-people',
      activeLldId: 'lld-blinkit',
      activeHldId: 'hld-twitter',
      completed: {},
      mcqAnswers: {},
      starNotes: {}
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    updateProgressBadge();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getExpObj() {
    return DATA.experienceLevels.find((e) => e.id === state.expLevel) || DATA.experienceLevels[1];
  }

  function getLevelBadge(levels) {
    const isRecommended = levels.includes(state.expLevel);
    if (isRecommended) {
      return `<span class="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">Recommended for ${state.expLevel} Yrs</span>`;
    }
    return `<span class="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">Stretch / Optional</span>`;
  }

  function diffBadge(diff) {
    const map = {
      Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Medium: 'bg-amber-50 text-amber-700 border-amber-200',
      Hard: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return `<span class="rounded-md border px-2 py-0.5 text-[11px] font-semibold ${map[diff] || 'bg-slate-100 text-slate-700'}">${diff}</span>`;
  }

  function updateProgressBadge() {
    const totalItems =
      DATA.round1OA.coding.length +
      DATA.round2DSA.length +
      DATA.round3LLD.length +
      DATA.round4HLD.length +
      DATA.round5BarRaiser.length;
    const done = Object.values(state.completed).filter(Boolean).length;
    const pct = totalItems ? Math.round((done / totalItems) * 100) : 0;
    const text = `${pct}% Ready (${done}/${totalItems})`;
    const b1 = document.getElementById('progress-badge');
    const b2 = document.getElementById('progress-badge-mobile');
    if (b1) b1.textContent = text;
    if (b2) b2.textContent = `${pct}% Ready`;
  }

  // --- SAFE JS TEST RUNNER ---
  function runJsTests(code, fnName, tests) {
    try {
      const wrapped = new Function(`${code}\n; return typeof ${fnName} === 'function' ? ${fnName} : null;`);
      const fn = wrapped();
      if (!fn) {
        return { error: `Function "${fnName}" not found. Keep the function name as "${fnName}".`, results: [] };
      }
      const results = tests.map((t, idx) => {
        const clonedInput = JSON.parse(JSON.stringify(t.input));
        const t0 = performance.now();
        const actual = fn(...clonedInput);
        const ms = (performance.now() - t0).toFixed(2);
        const pass = JSON.stringify(actual) === JSON.stringify(t.expected);
        return {
          idx: idx + 1,
          input: JSON.stringify(t.input),
          expected: JSON.stringify(t.expected),
          actual: JSON.stringify(actual),
          pass,
          ms
        };
      });
      return { error: null, results };
    } catch (err) {
      return { error: err.message, results: [] };
    }
  }

  // --- MONOTONIC STACK STEP GENERATOR (LC 1944) ---
  function buildMonotonicStackSteps(heights) {
    const steps = [];
    const n = heights.length;
    const ans = new Array(n).fill(null);
    const stack = [];
    steps.push({
      i: -1,
      stack: [],
      ans: [...ans],
      msg: 'Start from the rightmost person and maintain a decreasing stack of heights.'
    });
    for (let i = n - 1; i >= 0; i--) {
      let visible = 0;
      const popped = [];
      while (stack.length > 0 && stack[stack.length - 1] < heights[i]) {
        popped.push(stack.pop());
        visible++;
      }
      const seesTaller = stack.length > 0;
      if (seesTaller) visible++;
      ans[i] = visible;
      const msg =
        `Index ${i} (height ${heights[i]}): ` +
        (popped.length ? `popped shorter [${popped.join(', ')}] (+${popped.length}), ` : 'no shorter people popped, ') +
        (seesTaller ? `sees taller blocker ${stack[stack.length - 1]} (+1). ` : 'no taller person to the right. ') +
        `Total visible = ${visible}. Push ${heights[i]}.`;
      stack.push(heights[i]);
      steps.push({ i, stack: [...stack], ans: [...ans], msg });
    }
    return steps;
  }

  // --- SLIDING WINDOW STEP GENERATOR (LC 2831) ---
  function buildSlidingWindowSteps(nums, k) {
    const steps = [];
    const freq = new Map();
    let left = 0;
    let maxFreq = 0;
    steps.push({
      left: 0,
      right: -1,
      maxFreq: 0,
      deletions: 0,
      msg: `Goal: maximize equal subarray length after deleting at most k = ${k} elements.`
    });
    for (let right = 0; right < nums.length; right++) {
      const val = nums[right];
      const c = (freq.get(val) || 0) + 1;
      freq.set(val, c);
      if (c > maxFreq) maxFreq = c;
      let shrunk = false;
      if (right - left + 1 - maxFreq > k) {
        freq.set(nums[left], freq.get(nums[left]) - 1);
        left++;
        shrunk = true;
      }
      const winLen = right - left + 1;
      const deletions = winLen - maxFreq;
      steps.push({
        left,
        right,
        maxFreq,
        deletions,
        msg:
          `Window [${left}..${right}] (added ${val}): maxFreq = ${maxFreq}, deletions needed = ${winLen} - ${maxFreq} = ${deletions} ` +
          (shrunk ? `(exceeded k=${k}, so shifted left to ${left}).` : `(<= k=${k}, valid!).`)
      });
    }
    return steps;
  }

  // --- RENDER HEADER CONTROLS ---
  function renderHeader() {
    const expContainer = document.getElementById('exp-selector');
    expContainer.innerHTML = DATA.experienceLevels
      .map(
        (lvl) => `
      <button data-exp="${lvl.id}" class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
          state.expLevel === lvl.id
            ? 'bg-slate-900 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }">${lvl.label}</button>`
      )
      .join('');

    expContainer.querySelectorAll('button').forEach((btn) => {
      btn.onclick = () => {
        state.expLevel = btn.dataset.exp;
        saveState();
        renderAll();
      };
    });

    const toggle = document.getElementById('filter-level-toggle');
    toggle.checked = state.onlyMyLevel;
    toggle.onchange = () => {
      state.onlyMyLevel = toggle.checked;
      saveState();
      renderRoundContent();
    };

    const tabs = document.getElementById('round-tabs');
    tabs.innerHTML = ROUNDS.map(
      (r) => `
      <button data-round="${r.id}" class="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
        state.activeRound === r.id
          ? 'tab-active shadow-sm'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }">${r.label}</button>`
    ).join('');

    tabs.querySelectorAll('button').forEach((btn) => {
      btn.onclick = () => {
        state.activeRound = btn.dataset.round;
        saveState();
        renderAll();
      };
    });
  }

  // --- RENDER EXPERIENCE BANNER ---
  function renderExpBanner() {
    const exp = getExpObj();
    const banner = document.getElementById('exp-banner');
    const roundKey = state.activeRound;
    banner.innerHTML = `
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-3xl">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">${exp.label} Track</span>
            <h2 class="text-sm font-extrabold text-slate-900 sm:text-base">${exp.title}</h2>
          </div>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">${exp.focusSummary}</p>
          <p class="mt-2 rounded-lg bg-white/80 border border-indigo-100 px-3 py-2 text-xs text-slate-700">
            <strong class="text-indigo-700">Interviewer Bar for This Round:</strong> ${exp.expectations[roundKey]}
          </p>
        </div>
        <div class="w-full lg:w-72 shrink-0 rounded-xl border border-slate-200 bg-white p-3.5">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Recommended Prep Weightage</p>
          <div class="space-y-1.5 text-xs">
            ${Object.entries(exp.weights)
              .map(([k, v]) => {
                const labelMap = { oa: 'R1: OA', dsa: 'R2: DSA', lld: 'R3: LLD', hld: 'R4: HLD', bar: 'R5: Bar Raiser' };
                return `
                  <div class="flex items-center gap-2">
                    <span class="w-24 font-medium text-slate-600">${labelMap[k]}</span>
                    <div class="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div class="h-full rounded-full ${k === roundKey ? 'bg-indigo-600' : 'bg-slate-400'}" style="width:${v}%"></div>
                    </div>
                    <span class="w-8 text-right font-bold text-slate-700">${v}%</span>
                  </div>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- ROUND 1: ONLINE ASSESSMENT ---
  function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderRound1OA(container) {
    const problems = DATA.round1OA.coding.filter((p) => !state.onlyMyLevel || p.levels.includes(state.expLevel));
    const mcqs = DATA.round1OA.mcqs.filter((m) => !state.onlyMyLevel || m.levels.includes(state.expLevel));

    container.innerHTML = `
      <!-- Timer Bar -->
      <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">Timed Online Assessment Simulator</h3>
          <p class="text-xs text-slate-500">Practice solving under real screening pressure. Run unit tests directly in your browser.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span id="oa-timer-display" class="rounded-xl bg-slate-900 px-4 py-2 font-mono text-base font-bold text-white">${formatTime(timerSeconds)}</span>
          <button id="oa-timer-toggle" class="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">${timerRunning ? 'Pause' : 'Start Timer'}</button>
          <button id="oa-timer-reset" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Reset (45m)</button>
        </div>
      </div>

      <!-- Coding Tasks -->
      <div class="space-y-5">
        ${problems
          .map(
            (p) => `
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h4 class="text-base font-bold text-slate-900">${p.title}</h4>
                  ${diffBadge(p.difficulty)}
                  ${getLevelBadge(p.levels)}
                  <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">${p.pattern}</span>
                </div>
                <p class="mt-2 text-sm text-slate-600">${p.description}</p>
              </div>
              <div class="flex items-center gap-2">
                <a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
                  ${p.sourceName} ↗
                </a>
                <button data-done="${p.id}" class="rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              state.completed[p.id]
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }">${state.completed[p.id] ? '✓ Solved' : 'Mark Solved'}</button>
              </div>
            </div>

            <div class="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div class="lg:col-span-5 space-y-3">
                <div class="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5 text-xs text-slate-700">
                  <strong class="block text-indigo-900 mb-1">Beginner Intuition</strong>
                  ${p.intuition}
                  <p class="mt-2 font-mono text-[11px] text-indigo-700">${p.complexity}</p>
                </div>
                <details class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <summary class="cursor-pointer font-semibold text-slate-700">Progressive Hints (${p.hints.length})</summary>
                  <ul class="mt-2 list-disc pl-4 space-y-1 text-slate-600">
                    ${p.hints.map((h) => `<li>${h}</li>`).join('')}
                  </ul>
                </details>
              </div>

              <div class="lg:col-span-7 space-y-2.5">
                <textarea id="code-${p.id}" rows="9" class="code-editor w-full rounded-xl border border-slate-300 bg-slate-950 p-3.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none">${escapeHtml(p.starterCode)}</textarea>
                <div class="flex flex-wrap items-center gap-2">
                  <button data-run-oa="${p.id}" class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">▶ Run Unit Tests (${p.tests.length})</button>
                  <button data-sol-oa="${p.id}" class="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Load Verified Solution</button>
                </div>
                <div id="out-${p.id}" class="space-y-1.5"></div>
              </div>
            </div>
          </article>`
          )
          .join('')}
      </div>

      <!-- MCQs -->
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="text-base font-bold text-slate-900">Rapid Stack, Complexity & SRE MCQs</h3>
        <p class="text-xs text-slate-500 mb-4">Common screening MCQs backed by official documentation.</p>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          ${mcqs
            .map((m) => {
              const chosen = state.mcqAnswers[m.id];
              return `
              <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p class="text-xs font-bold text-slate-900">${m.question}</p>
                <div class="mt-3 space-y-1.5">
                  ${m.options
                    .map((opt, idx) => {
                      let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';
                      if (chosen !== undefined) {
                        if (idx === m.correctIndex) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        else if (idx === chosen) cls = 'border-rose-400 bg-rose-50 text-rose-800';
                      }
                      return `<button data-mcq="${m.id}" data-opt="${idx}" class="w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}">${opt}</button>`;
                    })
                    .join('')}
                </div>
                ${
                  chosen !== undefined
                    ? `<div class="mt-3 rounded-lg bg-white border border-slate-200 p-2.5 text-[11px] text-slate-600">
                        <strong class="${chosen === m.correctIndex ? 'text-emerald-700' : 'text-rose-700'}">${
                        chosen === m.correctIndex ? '✓ Correct!' : '✗ Not quite.'
                      }</strong> ${m.explanation}
                        ${m.sourceUrl ? `<a href="${m.sourceUrl}" target="_blank" class="ml-1 font-semibold text-indigo-600 underline">Official Docs ↗</a>` : ''}
                      </div>`
                    : ''
                }
              </div>`;
            })
            .join('')}
        </div>
      </div>
    `;

    // Timer handlers
    document.getElementById('oa-timer-toggle').onclick = () => {
      timerRunning = !timerRunning;
      if (timerRunning) {
        timerInterval = setInterval(() => {
          if (timerSeconds > 0) timerSeconds--;
          const el = document.getElementById('oa-timer-display');
          if (el) el.textContent = formatTime(timerSeconds);
        }, 1000);
      } else {
        clearInterval(timerInterval);
      }
      renderRound1OA(container);
    };
    document.getElementById('oa-timer-reset').onclick = () => {
      clearInterval(timerInterval);
      timerRunning = false;
      timerSeconds = 45 * 60;
      renderRound1OA(container);
    };

    // Run & Solution buttons
    problems.forEach((p) => {
      container.querySelector(`[data-run-oa="${p.id}"]`).onclick = () => {
        const code = document.getElementById(`code-${p.id}`).value;
        const out = document.getElementById(`out-${p.id}`);
        const res = runJsTests(code, p.fnName, p.tests);
        renderTestOutput(out, res, p.id);
      };
      container.querySelector(`[data-sol-oa="${p.id}"]`).onclick = () => {
        document.getElementById(`code-${p.id}`).value = p.solutionCode;
      };
      container.querySelector(`[data-done="${p.id}"]`).onclick = () => {
        state.completed[p.id] = !state.completed[p.id];
        saveState();
        renderRound1OA(container);
      };
    });

    // MCQ handlers
    container.querySelectorAll('[data-mcq]').forEach((btn) => {
      btn.onclick = () => {
        state.mcqAnswers[btn.dataset.mcq] = Number(btn.dataset.opt);
        saveState();
        renderRound1OA(container);
      };
    });
  }

  function renderTestOutput(outEl, res, itemId) {
    if (res.error) {
      outEl.innerHTML = `<div class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 font-mono">Error: ${escapeHtml(res.error)}</div>`;
      return;
    }
    const allPass = res.results.every((r) => r.pass);
    if (allPass && itemId) {
      state.completed[itemId] = true;
      saveState();
    }
    outEl.innerHTML = `
      <div class="rounded-xl border ${allPass ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'} p-3 text-xs space-y-1.5">
        <p class="font-bold ${allPass ? 'text-emerald-800' : 'text-amber-800'}">
          ${allPass ? '✓ All Unit Tests Passed!' : 'Some tests failed — check edge cases below:'}
        </p>
        ${res.results
          .map(
            (r) => `
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border ${r.pass ? 'border-emerald-100' : 'border-rose-200'} font-mono text-[11px]">
            <span>Test #${r.idx}: ${r.pass ? '<strong class="text-emerald-600">PASS</strong>' : '<strong class="text-rose-600">FAIL</strong>'}</span>
            <span class="text-slate-500">Expected: ${escapeHtml(r.expected)} | Got: ${escapeHtml(r.actual)} (${r.ms}ms)</span>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  // --- ROUND 2: DSA LAB ---
  function renderRound2DSA(container) {
    const list = DATA.round2DSA.filter((p) => !state.onlyMyLevel || p.levels.includes(state.expLevel));
    if (!list.find((p) => p.id === state.activeDsaId) && list.length > 0) {
      state.activeDsaId = list[0].id;
    }
    const active = list.find((p) => p.id === state.activeDsaId) || DATA.round2DSA[0];

    container.innerHTML = `
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Problem Picker Sidebar -->
        <aside class="lg:col-span-4 space-y-2.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">DSA Pattern Bank (${list.length})</h3>
          ${list
            .map(
              (p) => `
            <button data-pick-dsa="${p.id}" class="w-full rounded-xl border p-3.5 text-left transition-all ${
                p.id === active.id
                  ? 'border-indigo-500 bg-indigo-50/60 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-indigo-600">${p.family}</span>
                ${diffBadge(p.difficulty)}
              </div>
              <p class="mt-1 text-sm font-bold text-slate-900">${p.title}</p>
              <div class="mt-2 flex flex-wrap items-center justify-between gap-1">
                ${getLevelBadge(p.levels)}
                ${state.completed[p.id] ? '<span class="text-xs font-bold text-emerald-600">✓ Solved</span>' : ''}
              </div>
            </button>`
            )
            .join('')}
        </aside>

        <!-- Active Problem Workspace -->
        <div class="lg:col-span-8 space-y-5">
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">${active.family}</span>
                  ${diffBadge(active.difficulty)}
                  ${getLevelBadge(active.levels)}
                </div>
                <h3 class="mt-2 text-xl font-extrabold text-slate-900">${active.title}</h3>
              </div>
              <a href="${active.sourceUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">
                ${active.sourceName} ↗
              </a>
            </div>

            <p class="mt-3 text-sm leading-relaxed text-slate-700">${active.description}</p>

            <div class="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs leading-relaxed text-slate-800">
              <strong class="block text-indigo-900 mb-1">Beginner-Friendly Intuition</strong>
              ${active.beginnerIntuition}
              <p class="mt-2 font-mono font-semibold text-indigo-700">${active.complexity}</p>
            </div>
          </div>

          <!-- Interactive Visualizer Slot -->
          ${active.hasVisualizer ? `<div id="dsa-visualizer" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"></div>` : ''}

          <!-- Runnable Sandbox -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-bold text-slate-900">In-Browser Practice Sandbox (JavaScript)</h4>
              <button id="dsa-mark-done" class="rounded-lg border px-3 py-1 text-xs font-semibold ${
                state.completed[active.id]
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }">${state.completed[active.id] ? '✓ Marked Solved' : 'Mark Solved'}</button>
            </div>
            <textarea id="dsa-code-editor" rows="11" class="code-editor w-full rounded-xl border border-slate-300 bg-slate-950 p-4 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none">${escapeHtml(active.starterCode)}</textarea>
            <div class="flex flex-wrap items-center gap-2">
              <button id="dsa-run-btn" class="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">▶ Run All ${active.tests.length} Unit Tests</button>
              <button id="dsa-sol-btn" class="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Reveal Verified Solution</button>
              <button id="dsa-reset-btn" class="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50">Reset Starter</button>
            </div>
            <div id="dsa-test-out"></div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pick-dsa]').forEach((btn) => {
      btn.onclick = () => {
        state.activeDsaId = btn.dataset.pickDsa;
        saveState();
        renderRound2DSA(container);
      };
    });

    document.getElementById('dsa-run-btn').onclick = () => {
      const code = document.getElementById('dsa-code-editor').value;
      const res = runJsTests(code, active.fnName, active.tests);
      renderTestOutput(document.getElementById('dsa-test-out'), res, active.id);
    };
    document.getElementById('dsa-sol-btn').onclick = () => {
      document.getElementById('dsa-code-editor').value = active.solutionCode;
    };
    document.getElementById('dsa-reset-btn').onclick = () => {
      document.getElementById('dsa-code-editor').value = active.starterCode;
    };
    document.getElementById('dsa-mark-done').onclick = () => {
      state.completed[active.id] = !state.completed[active.id];
      saveState();
      renderRound2DSA(container);
    };

    if (active.hasVisualizer === 'monotonic-stack') {
      msSteps = buildMonotonicStackSteps(msHeights);
      if (msStepIdx >= msSteps.length) msStepIdx = 0;
      renderMonotonicVisualizer();
    } else if (active.hasVisualizer === 'sliding-window') {
      swSteps = buildSlidingWindowSteps(swNums, swK);
      if (swStepIdx >= swSteps.length) swStepIdx = 0;
      renderSlidingWindowVisualizer();
    }
  }

  function renderMonotonicVisualizer() {
    const box = document.getElementById('dsa-visualizer');
    if (!box) return;
    const step = msSteps[msStepIdx];
    const maxH = Math.max(...msHeights, 1);

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-bold text-slate-900">Step-by-Step Monotonic Stack Visualizer</h4>
          <p class="text-xs text-slate-500">Heights: [${msHeights.join(', ')}] — Step ${msStepIdx} / ${msSteps.length - 1}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="ms-prev" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">← Prev</button>
          <button id="ms-next" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">Next →</button>
          <button id="ms-reset" class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50">Reset</button>
        </div>
      </div>

      <div class="flex items-end justify-around gap-2 h-40 rounded-xl bg-slate-50 border border-slate-200 p-4">
        ${msHeights
          .map((h, idx) => {
            const isCurr = idx === step.i;
            const pct = Math.round((h / maxH) * 100);
            return `
              <div class="flex flex-col items-center flex-1">
                <span class="text-[11px] font-bold mb-1 ${isCurr ? 'text-indigo-700' : 'text-slate-600'}">${h}</span>
                <div class="w-full max-w-[44px] rounded-t-lg bar-transition ${
                  isCurr ? 'bg-indigo-600' : idx > step.i && step.i !== -1 ? 'bg-slate-400' : 'bg-slate-300'
                }" style="height:${Math.max(18, pct)}px"></div>
                <span class="mt-1 text-[10px] font-mono text-slate-500">ans=${step.ans[idx] === null ? '?' : step.ans[idx]}</span>
              </div>`;
          })
          .join('')}
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-100">
        <span>${step.msg}</span>
        <span class="font-mono text-indigo-300">Stack (bottom→top): [${step.stack.join(', ')}]</span>
      </div>
    `;

    document.getElementById('ms-prev').onclick = () => {
      msStepIdx = Math.max(0, msStepIdx - 1);
      renderMonotonicVisualizer();
    };
    document.getElementById('ms-next').onclick = () => {
      msStepIdx = Math.min(msSteps.length - 1, msStepIdx + 1);
      renderMonotonicVisualizer();
    };
    document.getElementById('ms-reset').onclick = () => {
      msStepIdx = 0;
      renderMonotonicVisualizer();
    };
  }

  function renderSlidingWindowVisualizer() {
    const box = document.getElementById('dsa-visualizer');
    if (!box) return;
    const step = swSteps[swStepIdx];

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 class="text-sm font-bold text-slate-900">Step-by-Step Sliding Window Visualizer (k = ${swK})</h4>
          <p class="text-xs text-slate-500">Step ${swStepIdx} / ${swSteps.length - 1}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="sw-prev" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">← Prev</button>
          <button id="sw-next" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">Next →</button>
          <button id="sw-reset" class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50">Reset</button>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 p-4">
        ${swNums
          .map((val, idx) => {
            const inWin = step.right >= 0 && idx >= step.left && idx <= step.right;
            return `
              <div class="flex flex-col items-center">
                <div class="flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-base font-bold transition-all ${
                  inWin ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-slate-300 bg-white text-slate-700'
                }">${val}</div>
                <span class="mt-1 text-[10px] font-mono text-slate-500">
                  ${idx === step.left && step.right >= 0 ? 'L' : ''}${idx === step.right ? ' R' : ''} [${idx}]
                </span>
              </div>`;
          })
          .join('')}
      </div>

      <div class="mt-3 rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-100">
        ${step.msg}
      </div>
    `;

    document.getElementById('sw-prev').onclick = () => {
      swStepIdx = Math.max(0, swStepIdx - 1);
      renderSlidingWindowVisualizer();
    };
    document.getElementById('sw-next').onclick = () => {
      swStepIdx = Math.min(swSteps.length - 1, swStepIdx + 1);
      renderSlidingWindowVisualizer();
    };
    document.getElementById('sw-reset').onclick = () => {
      swStepIdx = 0;
      renderSlidingWindowVisualizer();
    };
  }

  // --- ROUND 3: LLD / MACHINE CODING ---
  function renderRound3LLD(container) {
    const list = DATA.round3LLD.filter((p) => !state.onlyMyLevel || p.levels.includes(state.expLevel));
    if (!list.find((p) => p.id === state.activeLldId) && list.length > 0) {
      state.activeLldId = list[0].id;
    }
    const active = list.find((p) => p.id === state.activeLldId) || DATA.round3LLD[0];

    container.innerHTML = `
      <div class="flex flex-wrap gap-2">
        ${list
          .map(
            (sys) => `
          <button data-pick-lld="${sys.id}" class="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              sys.id === active.id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }">${sys.title}</button>`
          )
          .join('')}
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Requirements, Class Diagram & Patterns -->
        <div class="lg:col-span-7 space-y-5">
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-extrabold text-slate-900">${active.title}</h3>
                ${getLevelBadge(active.levels)}
              </div>
              <div class="flex items-center gap-2">
                <a href="${active.sourceUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">${active.sourceName} ↗</a>
                <button id="lld-done" class="rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  state.completed[active.id] ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'
                }">${state.completed[active.id] ? '✓ Mastered' : 'Mark Mastered'}</button>
              </div>
            </div>

            <h4 class="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">Functional & Concurrency Requirements</h4>
            <ul class="mt-2 list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              ${active.requirements.map((r) => `<li>${r}</li>`).join('')}
            </ul>

            <h4 class="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400">SOLID & Design Patterns Applied</h4>
            <div class="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              ${active.patterns
                .map(
                  (pt) => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <strong class="block text-indigo-700">${pt.name}</strong>
                  <p class="mt-1 text-slate-600">${pt.usage}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">UML Class Relationships</h4>
            <pre class="overflow-x-auto rounded-xl bg-slate-950 p-4 text-[11px] text-emerald-300">${escapeHtml(active.classDiagram)}</pre>

            <h4 class="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Extensible Machine Coding Skeleton</h4>
            <pre class="overflow-x-auto rounded-xl bg-slate-950 p-4 text-[11px] text-slate-100">${escapeHtml(active.codeSample)}</pre>
          </div>
        </div>

        <!-- Live Interactive Simulator -->
        <div class="lg:col-span-5">
          <div id="lld-simulator" class="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sticky top-28"></div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pick-lld]').forEach((btn) => {
      btn.onclick = () => {
        state.activeLldId = btn.dataset.pickLld;
        saveState();
        renderRound3LLD(container);
      };
    });

    document.getElementById('lld-done').onclick = () => {
      state.completed[active.id] = !state.completed[active.id];
      saveState();
      renderRound3LLD(container);
    };

    renderLldSimulator(active.simulatorType);
  }

  function renderLldSimulator(type) {
    const sim = document.getElementById('lld-simulator');
    if (!sim) return;

    if (type === 'blinkit') {
      sim.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">Live Blinkit Dark-Store Simulator</h4>
        <p class="text-xs text-slate-500 mt-0.5">${blinkitStore.name} — Test atomic inventory reservation & NearestRiderStrategy.</p>

        <div class="mt-4 space-y-2">
          ${blinkitStore.items
            .map(
              (item) => `
            <div class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div>
                <p class="font-bold text-slate-900">${item.name}</p>
                <p class="text-slate-500">₹${item.price} • Stock: <strong class="${item.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}">${item.stock}</strong></p>
              </div>
              <button data-buy="${item.sku}" ${item.stock === 0 ? 'disabled' : ''} class="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">
                Order 1
              </button>
            </div>`
            )
            .join('')}
        </div>

        <h5 class="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">Active Orders (${blinkitStore.orders.length})</h5>
        <div class="mt-2 space-y-2 max-h-56 overflow-y-auto">
          ${
            blinkitStore.orders.length === 0
              ? '<p class="text-xs text-slate-400 italic">Click "Order 1" above to trigger inventory lock + rider dispatch.</p>'
              : blinkitStore.orders
                  .map(
                    (o, idx) => `
                <div class="rounded-xl border border-slate-200 p-3 text-xs bg-white">
                  <div class="flex items-center justify-between">
                    <strong>#${o.id} — ${o.itemName}</strong>
                    <span class="rounded bg-indigo-50 px-2 py-0.5 font-bold text-indigo-700">${o.status}</span>
                  </div>
                  <p class="mt-1 text-slate-500">Rider: ${o.rider}</p>
                  ${
                    o.status !== 'DELIVERED'
                      ? `<button data-adv="${idx}" class="mt-2 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-50">Advance State →</button>`
                      : ''
                  }
                </div>`
                  )
                  .join('')
          }
        </div>
      `;

      sim.querySelectorAll('[data-buy]').forEach((btn) => {
        btn.onclick = () => {
          const item = blinkitStore.items.find((i) => i.sku === btn.dataset.buy);
          if (!item || item.stock <= 0) return;
          item.stock -= 1;
          const rider = blinkitStore.riders
            .filter((r) => r.status === 'AVAILABLE')
            .sort((a, b) => a.distKm - b.distKm)[0];
          if (rider) rider.status = 'ASSIGNED';
          blinkitStore.orders.unshift({
            id: 1001 + blinkitStore.orders.length,
            itemName: item.name,
            rider: rider ? `${rider.name} (${rider.distKm} km away)` : 'Queued (No free rider)',
            riderRef: rider || null,
            status: 'CREATED'
          });
          renderLldSimulator('blinkit');
        };
      });

      const FLOW = ['CREATED', 'PACKING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
      sim.querySelectorAll('[data-adv]').forEach((btn) => {
        btn.onclick = () => {
          const order = blinkitStore.orders[Number(btn.dataset.adv)];
          const next = FLOW[FLOW.indexOf(order.status) + 1];
          if (next) order.status = next;
          if (order.status === 'DELIVERED' && order.riderRef) {
            order.riderRef.status = 'AVAILABLE';
          }
          renderLldSimulator('blinkit');
        };
      });
    } else if (type === 'splitwise') {
      const balances = { Alice: 0, Bob: 0, Charlie: 0 };
      splitExpenses.forEach((ex) => {
        const share = ex.amount / ex.users.length;
        ex.users.forEach((u) => {
          if (u !== ex.paidBy) {
            balances[u] -= share;
            balances[ex.paidBy] += share;
          }
        });
      });

      sim.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">Live Splitwise Balance Engine</h4>
        <p class="text-xs text-slate-500 mt-0.5">Add an Equal Split expense and watch net balances update in real time.</p>

        <form id="sw-add-form" class="mt-4 space-y-2.5 text-xs">
          <input id="sw-desc" required placeholder="Expense (e.g., Cab to Airport)" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <div class="grid grid-cols-2 gap-2">
            <select id="sw-payer" class="rounded-lg border border-slate-300 px-2.5 py-2 bg-white">
              <option>Alice</option><option>Bob</option><option>Charlie</option>
            </select>
            <input id="sw-amt" required type="number" min="1" placeholder="Amount ₹" class="rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <button type="submit" class="w-full rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700">Add Equal Split (3 People)</button>
        </form>

        <h5 class="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">Net Balances</h5>
        <div class="mt-2 space-y-1.5 text-xs">
          ${Object.entries(balances)
            .map(
              ([u, val]) => `
            <div class="flex justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <strong>${u}</strong>
              <span class="font-mono font-bold ${val >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${val >= 0 ? `+₹${val.toFixed(0)} (gets back)` : `-₹${Math.abs(val).toFixed(0)} (owes)`}</span>
            </div>`
            )
            .join('')}
        </div>
      `;

      document.getElementById('sw-add-form').onsubmit = (e) => {
        e.preventDefault();
        splitExpenses.push({
          desc: document.getElementById('sw-desc').value,
          paidBy: document.getElementById('sw-payer').value,
          amount: Number(document.getElementById('sw-amt').value),
          mode: 'EQUAL',
          users: ['Alice', 'Bob', 'Charlie']
        });
        renderLldSimulator('splitwise');
      };
    } else if (type === 'ratelimiter') {
      sim.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">Live Token Bucket Simulator</h4>
        <p class="text-xs text-slate-500 mt-0.5">Capacity: ${rlState.capacity} tokens • Refill: ${rlState.refillPerSec} token/sec.</p>
        <div class="mt-4 flex items-center justify-between rounded-xl bg-slate-900 p-4 text-white">
          <div>
            <p class="text-[11px] text-slate-400">Available Tokens</p>
            <p class="font-mono text-2xl font-extrabold text-emerald-400">${rlState.tokens.toFixed(1)} / ${rlState.capacity}</p>
          </div>
          <button id="rl-fire" class="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold hover:bg-indigo-500">Send API Request</button>
        </div>
        <div class="mt-3 space-y-1.5 max-h-48 overflow-y-auto text-xs font-mono">
          ${rlState.logs
            .map(
              (l) => `
            <div class="rounded-lg px-3 py-1.5 ${l.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
              ${l.time} — ${l.ok ? '200 OK (Allowed)' : '429 Too Many Requests'}
            </div>`
            )
            .join('')}
        </div>
      `;

      document.getElementById('rl-fire').onclick = () => {
        const now = Date.now();
        const elapsed = (now - rlState.lastMs) / 1000;
        rlState.tokens = Math.min(rlState.capacity, rlState.tokens + elapsed * rlState.refillPerSec);
        rlState.lastMs = now;
        let ok = false;
        if (rlState.tokens >= 1) {
          rlState.tokens -= 1;
          ok = true;
        }
        rlState.logs.unshift({ time: new Date().toLocaleTimeString(), ok });
        rlState.logs = rlState.logs.slice(0, 8);
        renderLldSimulator('ratelimiter');
      };
    }
  }

  // --- ROUND 4: HLD STUDIO ---
  function renderRound4HLD(container) {
    const list = DATA.round4HLD.filter((p) => !state.onlyMyLevel || p.levels.includes(state.expLevel));
    if (!list.find((p) => p.id === state.activeHldId) && list.length > 0) {
      state.activeHldId = list[0].id;
    }
    const active = list.find((p) => p.id === state.activeHldId) || DATA.round4HLD[0];

    container.innerHTML = `
      <div class="flex flex-wrap gap-2">
        ${list
          .map(
            (sys) => `
          <button data-pick-hld="${sys.id}" class="rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              sys.id === active.id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }">${sys.title}</button>`
          )
          .join('')}
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7 space-y-5">
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-extrabold text-slate-900">${active.title}</h3>
                ${getLevelBadge(active.levels)}
              </div>
              <button id="hld-done" class="rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                state.completed[active.id] ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'
              }">${state.completed[active.id] ? '✓ Mastered' : 'Mark Mastered'}</button>
            </div>

            <h4 class="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">API Contracts</h4>
            <div class="mt-2 space-y-1.5">
              ${active.apis.map((a) => `<div class="rounded-lg bg-slate-950 px-3 py-2 font-mono text-[11px] text-indigo-300">${escapeHtml(a)}</div>`).join('')}
            </div>

            <h4 class="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">Database & Cache Schema</h4>
            <ul class="mt-2 list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              ${active.schema.map((s) => `<li>${s}</li>`).join('')}
            </ul>

            <h4 class="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400">Architecture Deep-Dive & Trade-offs</h4>
            <div class="mt-2 space-y-2.5">
              ${active.deepDive
                .map(
                  (d) => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <strong class="block text-slate-900">${d.title}</strong>
                  <p class="mt-1 text-slate-600 leading-relaxed">${d.detail}</p>
                </div>`
                )
                .join('')}
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <span class="text-[11px] font-bold text-slate-400">Official Sources:</span>
              ${active.sources
                .map(
                  (src) =>
                    `<a href="${src.url}" target="_blank" rel="noopener noreferrer" class="rounded-md bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">${src.name} ↗</a>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-5">
          <!-- Interactive Trade-off Simulator -->
          <div id="hld-sim-box" class="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm"></div>

          <!-- Rapid Q&A Flashcards -->
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 class="text-sm font-extrabold text-slate-900 mb-3">Rapid HLD Follow-Up Flashcards</h4>
            <div class="space-y-2.5">
              ${DATA.hldFlashcards
                .map(
                  (fc) => `
                <details class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <summary class="cursor-pointer font-bold text-slate-800">${fc.q}</summary>
                  <p class="mt-2 text-slate-600 leading-relaxed">${fc.a}</p>
                </details>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pick-hld]').forEach((btn) => {
      btn.onclick = () => {
        state.activeHldId = btn.dataset.pickHld;
        saveState();
        renderRound4HLD(container);
      };
    });

    document.getElementById('hld-done').onclick = () => {
      state.completed[active.id] = !state.completed[active.id];
      saveState();
      renderRound4HLD(container);
    };

    renderHldSimulator(active.simulatorType);
  }

  function renderHldSimulator(type) {
    const box = document.getElementById('hld-sim-box');
    if (!box) return;

    if (type === 'fanout') {
      box.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">Push vs. Pull Fan-out Trade-off Simulator</h4>
        <p class="text-xs text-slate-500 mt-0.5">Adjust author follower count to see why Twitter uses a Hybrid model.</p>
        <div class="mt-4 space-y-3 text-xs">
          <div>
            <label class="flex justify-between font-semibold text-slate-700">
              <span>Author Followers</span>
              <span id="fanout-f-val" class="font-mono text-indigo-700">50,000</span>
            </label>
            <input id="fanout-f" type="range" min="100" max="5000000" step="1000" value="50000" class="w-full mt-1" />
          </div>
          <div id="fanout-verdict" class="rounded-xl p-3.5 border text-xs"></div>
        </div>
      `;
      const slider = document.getElementById('fanout-f');
      const update = () => {
        const f = Number(slider.value);
        document.getElementById('fanout-f-val').textContent = f.toLocaleString();
        const isCeleb = f >= 100000;
        const v = document.getElementById('fanout-verdict');
        v.className = `rounded-xl p-3.5 border text-xs ${isCeleb ? 'bg-amber-50 border-amber-200 text-amber-950' : 'bg-emerald-50 border-emerald-200 text-emerald-950'}`;
        v.innerHTML = isCeleb
          ? `<strong>Celebrity Tier (Pull on Read):</strong> Pushing 1 tweet to ${f.toLocaleString()} Redis ZSETs would trigger massive write amplification (~${Math.round(f / 50000)}s lag). Keep tweet in author's outbox and merge at read time.`
          : `<strong>Standard Tier (Push / Fan-out on Write):</strong> Kafka workers can push to ${f.toLocaleString()} active follower caches in milliseconds, giving followers O(1) sub-10ms feed reads.`;
      };
      slider.oninput = update;
      update();
    } else if (type === 'url-estimator') {
      box.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">URL Shortener Capacity & QPS Estimator</h4>
        <div class="mt-3 space-y-3 text-xs">
          <div>
            <label class="flex justify-between font-semibold text-slate-700">
              <span>New URLs / Day (Millions)</span>
              <span id="url-m-val" class="font-mono text-indigo-700">10M</span>
            </label>
            <input id="url-m" type="range" min="1" max="100" value="10" class="w-full mt-1" />
          </div>
          <div id="url-stats" class="rounded-xl bg-slate-900 p-3.5 text-slate-100 font-mono space-y-1"></div>
        </div>
      `;
      const slider = document.getElementById('url-m');
      const update = () => {
        const m = Number(slider.value);
        document.getElementById('url-m-val').textContent = `${m}M / day`;
        const writeQps = Math.round((m * 1e6) / 86400);
        const readQps = writeQps * 100;
        const storage5YrTB = ((m * 1e6 * 365 * 5 * 500) / 1e12).toFixed(2);
        document.getElementById('url-stats').innerHTML = `
          <div>Write QPS: ~${writeQps.toLocaleString()} req/sec</div>
          <div>Read QPS (100:1): ~${readQps.toLocaleString()} req/sec</div>
          <div>5-Year Storage (~500B/row): ${storage5YrTB} TB</div>
        `;
      };
      slider.oninput = update;
      update();
    } else {
      box.innerHTML = `
        <h4 class="text-sm font-extrabold text-slate-900">Distributed Gateway Latency Budget</h4>
        <p class="mt-2 text-xs text-slate-600 leading-relaxed">
          A production rate limiter sits on the hot path of every request. Target overhead: <strong>&lt; 2ms p99</strong>.
          Use local in-memory rule caches + single-round-trip Redis Lua scripts to avoid double network hops.
        </p>
      `;
    }
  }

  // --- ROUND 5: MANAGERIAL + BAR RAISER ---
  function renderRound5Bar(container) {
    const list = DATA.round5BarRaiser.filter((p) => !state.onlyMyLevel || p.levels.includes(state.expLevel));

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h3 class="text-base font-bold text-slate-900">STAR-M Bar Raiser & Leadership Lab (${state.expLevel} Yrs Lens)</h3>
          <p class="text-xs text-slate-500">Draft your own stories below (auto-saved in browser) and export them as Markdown for revision.</p>
        </div>
        <button id="export-star-btn" class="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
          ⬇ Export My STAR-M Notes (.md)
        </button>
      </div>

      <div class="space-y-5">
        ${list
          .map(
            (q) => `
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h4 class="text-base font-extrabold text-slate-900">${q.title}</h4>
                  ${getLevelBadge(q.levels)}
                </div>
                <p class="mt-1.5 text-sm font-medium text-slate-700">"${q.prompt}"</p>
              </div>
              <div class="flex items-center gap-2">
                <a href="${q.sourceUrl}" target="_blank" rel="noopener noreferrer" class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50">${q.sourceName} ↗</a>
                <button data-bar-done="${q.id}" class="rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              state.completed[q.id] ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'
            }">${state.completed[q.id] ? '✓ Prepared' : 'Mark Prepared'}</button>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div class="lg:col-span-6 space-y-3">
                <div class="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs">
                  <strong class="block text-indigo-900 mb-1">Focus for ${state.expLevel} Yrs Experience:</strong>
                  <p class="text-slate-700">${q.levelGuidance[state.expLevel] || q.levelGuidance['3-6']}</p>
                </div>
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <strong class="block text-slate-900 mb-1">Hidden Interviewer Signals:</strong>
                  <ul class="list-disc pl-4 space-y-1 text-slate-600">
                    ${q.signals.map((s) => `<li>${s}</li>`).join('')}
                  </ul>
                </div>
                <details class="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs">
                  <summary class="cursor-pointer font-bold text-emerald-900">View Sample Strong STAR-M Answer</summary>
                  <p class="mt-2 leading-relaxed text-emerald-950">${q.modelAnswer}</p>
                </details>
              </div>

              <div class="lg:col-span-6">
                <label class="block text-xs font-bold text-slate-700 mb-1.5">Your STAR-M Story Scratchpad (Auto-Saved)</label>
                <textarea data-star="${q.id}" rows="9" placeholder="S (Situation): ...\nT (Task): ...\nA (Action — your specific technical & leadership moves): ...\nR (Result — concrete metrics): ...\nM (Metrics / Lessons learned): ..." class="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed focus:border-indigo-600 focus:outline-none">${escapeHtml(state.starNotes[q.id] || '')}</textarea>
              </div>
            </div>
          </article>`
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-star]').forEach((ta) => {
      ta.oninput = () => {
        state.starNotes[ta.dataset.star] = ta.value;
        saveState();
      };
    });

    container.querySelectorAll('[data-bar-done]').forEach((btn) => {
      btn.onclick = () => {
        state.completed[btn.dataset.barDone] = !state.completed[btn.dataset.barDone];
        saveState();
        renderRound5Bar(container);
      };
    });

    document.getElementById('export-star-btn').onclick = () => {
      let md = `# My STAR-M Bar Raiser Prep Notes (${state.expLevel} Yrs Track)\n\n`;
      DATA.round5BarRaiser.forEach((q) => {
        md += `## ${q.title}\n**Prompt:** ${q.prompt}\n\n${state.starNotes[q.id] || '_Not drafted yet._'}\n\n---\n\n`;
      });
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `star-m-notes-${state.expLevel}.md`;
      a.click();
      URL.revokeObjectURL(url);
    };
  }

  function renderRoundContent() {
    const container = document.getElementById('round-content');
    if (state.activeRound === 'oa') renderRound1OA(container);
    else if (state.activeRound === 'dsa') renderRound2DSA(container);
    else if (state.activeRound === 'lld') renderRound3LLD(container);
    else if (state.activeRound === 'hld') renderRound4HLD(container);
    else if (state.activeRound === 'bar') renderRound5Bar(container);
  }

  function renderAll() {
    renderHeader();
    renderExpBanner();
    renderRoundContent();
    updateProgressBadge();
  }

  document.getElementById('reset-progress-btn').onclick = () => {
    if (!window.confirm('Reset all saved progress, MCQ answers, and STAR-M notes?')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    renderAll();
  };

  renderAll();
})();
