/* Policies page – GET /policy, POST /policy/log, POST /policy/add */
(() => {
  'use strict';
  const { $, esc, icon, api, fmt, toast, modal, openDialog, closeDialog, formData, busy, DataTable } = SC;

  const KEYS = {
    ZONE:      { label: 'Zone',        unit: '',     tone: 'badge-info' },
    NOISE:     { label: 'Noise',       unit: ' dB',  tone: 'badge-warn' },
    SPEED:     { label: 'Speed',       unit: ' km/h', tone: 'badge-warn' },
    AQI:       { label: 'AQI',         unit: '',     tone: 'badge-warn' },
    BIN_LEVEL: { label: 'Bin level',   unit: '%',    tone: 'badge-warn' },
    PH_LEVEL:  { label: 'pH',          unit: '',     tone: 'badge-warn' },
  };
  const PRESETS = [
    { name: 'Residential at night', v: { zone: 'Residential', currentHour: 23, noiceLevel: 68, speed: 20, aqi: 40, binLevel: 30, phLevel: 7 } },
    { name: 'School zone speeding', v: { zone: 'School', currentHour: 8, noiceLevel: 35, speed: 62, aqi: 55, binLevel: 20, phLevel: 7 } },
    { name: 'Industrial smog', v: { zone: 'Industrial', currentHour: 14, noiceLevel: 35, speed: 30, aqi: 210, binLevel: 40, phLevel: 7 } },
    { name: 'Overflowing bins', v: { zone: 'Commercial', currentHour: 10, noiceLevel: 35, speed: 25, aqi: 70, binLevel: 92, phLevel: 7 } },
    { name: 'Reservoir pH', v: { zone: 'Reservoir', currentHour: 12, noiceLevel: 35, speed: 0, aqi: 30, binLevel: 0, phLevel: 9.1 } },
    { name: 'All normal', v: { zone: 'Residential', currentHour: 12, noiceLevel: 40, speed: 30, aqi: 50, binLevel: 30, phLevel: 7 } },
  ];

  let rules = [];
  let history = [];
  let seq = 0;

  /* ---------------------------------------------------------------- DSL */
  const parseDsl = (dsl) => String(dsl).split(/\s+AND\s+/).map((part) => {
    const [k, ...rest] = part.trim().split(':');
    return { key: k.trim(), value: rest.join(':').trim() };
  });
  const condChip = (c) => {
    const meta = KEYS[c.key];
    return `<span class="${meta ? meta.tone : 'badge-danger'} font-mono">${esc(c.key)}:${esc(c.value)}</span>`;
  };
  const dslChips = (dsl) => parseDsl(dsl).map(condChip).join('<span class="px-1 text-[10px] font-semibold tracking-wider text-ink-mute">AND</span>');
  const zonesOf = () => [...new Set(rules.flatMap((r) => parseDsl(r.dslExpression)).filter((c) => c.key === 'ZONE').map((c) => c.value))];

  /* -------------------------------------------------------- rules table */
  const ruleTable = new DataTable({
    el: '#rule-table', search: '#rule-search', pageSize: 6, empty: 'No policy rules defined.',
    defaultSort: { key: 'ruleId', dir: 'asc' },
    searchText: (r) => `${r.ruleId} ${r.ruleName} ${r.dslExpression}`,
    columns: [
      { key: 'ruleId', label: 'Rule', sortable: true, render: (r) => `<span class="whitespace-nowrap font-mono text-xs text-ink-soft">${esc(r.ruleId)}</span>` },
      { key: 'ruleName', label: 'Name', sortable: true, render: (r) => `<span class="font-medium text-ink">${esc(r.ruleName)}</span>` },
      { key: 'dslExpression', label: 'Condition', hide: 'md', render: (r) => `<span class="flex flex-wrap items-center gap-1">${dslChips(r.dslExpression)}</span>` },
      { key: 'act', label: '', th: 'text-right', td: 'text-right', render: () => `<button class="btn-ghost btn-sm" data-action="open">Details</button>` },
    ],
    onRowClick: showRule,
    onAction: (a, r) => showRule(r),
  });

  function showRule(r) {
    const conds = parseDsl(r.dslExpression);
    modal.open({
      title: r.ruleName,
      sub: r.ruleId,
      body: `<p class="field-label">Triggers when all conditions hold</p>
        <ul class="space-y-2">${conds.map((c) => {
          const m = KEYS[c.key];
          return `<li class="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas/60 px-3 py-2.5 text-sm">
            <span class="text-ink">${esc(m ? m.label : c.key)}</span>
            <span class="text-ink-soft">${c.key === 'ZONE' ? `is <strong class="text-ink">${esc(c.value)}</strong>` : `exceeds <strong class="text-ink">${esc(c.value)}${m ? m.unit : ''}</strong>`}</span></li>`;
        }).join('')}</ul>
        <p class="field-label mt-5">DSL expression</p>
        <div class="code">${esc(r.dslExpression)}</div>`,
      footer: [
        { label: 'Test this rule', kind: 'ghost', onClick: () => { const z = conds.find((c) => c.key === 'ZONE'); if (z) $('#e-zone').value = z.value; setTimeout(() => $('#form-eval').scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); } },
        { label: 'Close', kind: 'primary' },
      ],
    });
  }

  /* --------------------------------------------------------- simulator */
  const form = $('#form-eval');
  const setForm = (v) => Object.entries(v).forEach(([k, val]) => { form.elements[k].value = val; });
  $('#presets').innerHTML = PRESETS.map((p, i) => `<button type="button" data-p="${i}" class="btn-ghost btn-sm">${esc(p.name)}</button>`).join('');
  $('#presets').addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (b) { setForm(PRESETS[Number(b.dataset.p)].v); $('#e-result').classList.add('hidden'); }
  });

  const NUM = ['currentHour', 'noiceLevel', 'speed', 'aqi', 'binLevel'];
  function readForm() {
    const f = formData(form);
    const out = { zone: f.zone, phLevel: parseFloat(f.phLevel) };
    NUM.forEach((k) => { out[k] = Math.round(Number(f[k])); });
    return out;
  }
  function validate(p) {
    if (!p.zone) return 'Enter a zone.';
    if (NUM.some((k) => Number.isNaN(p[k])) || Number.isNaN(p.phLevel)) return 'Every reading must be a number.';
    if (p.currentHour < 0 || p.currentHour > 23) return 'Hour must be between 0 and 23.';
    if (NUM.concat('phLevel').some((k) => p[k] < 0)) return 'Readings cannot be negative.';
    return null;
  }

  const resultHtml = (list) => list.length
    ? `<div class="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4">
        <p class="flex items-center gap-2 text-sm font-semibold text-rose-300">${icon('alert', 'h-4 w-4')}${list.length} polic${list.length === 1 ? 'y' : 'ies'} violated</p>
        <ul class="mt-3 space-y-2">${list.map((v) => `<li class="rounded-lg border border-line bg-canvas/60 p-3 text-sm">
          <div class="flex flex-wrap items-center justify-between gap-2"><span class="font-medium text-ink">${esc(v.resultName)}</span><span class="font-mono text-xs text-ink-mute">${esc(v.resultId)}</span></div>
          <div class="mt-2 flex flex-wrap items-center gap-1">${dslChips(v.dslExpression)}</div></li>`).join('')}</ul></div>`
    : `<div class="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm text-emerald-300">${icon('check', 'h-5 w-5')}<span><strong class="font-semibold">Compliant.</strong> No policy rules were violated for these readings.</span></div>`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#e-error');
    err.classList.add('hidden');
    const p = readForm();
    const bad = validate(p);
    if (bad) { err.textContent = bad; err.classList.remove('hidden'); return; }
    busy($('#e-submit'), true, 'Evaluating…');
    try {
      const r = await api.post('/policy/log', p);
      const list = Array.isArray(r.json) ? r.json : [];
      history.unshift({ id: ++seq, at: new Date(), p, list, ms: r.ms });
      $('#e-result').innerHTML = resultHtml(list);
      $('#e-result').classList.remove('hidden');
      renderSummary();
    } catch (ex) {
      err.textContent = ex.message; err.classList.remove('hidden');
    } finally {
      busy($('#e-submit'), false);
    }
  });

  /* ----------------------------------------------------------- history */
  const histTable = new DataTable({
    el: '#hist-table', pageSize: 6, empty: 'No evaluations yet. Run a check above.',
    defaultSort: { key: 'id', dir: 'desc' },
    columns: [
      { key: 'id', label: '#', sortable: true, render: (h) => `<span class="font-mono text-xs text-ink-mute">${h.id}</span>` },
      { key: 'at', label: 'Time', sortable: true, sortValue: (h) => +h.at, hide: 'sm', render: (h) => `<span class="tabular-nums">${fmt.time(h.at)}</span>` },
      { key: 'zone', label: 'Zone', sortable: true, sortValue: (h) => h.p.zone, render: (h) => `<span class="font-medium text-ink">${esc(h.p.zone)}</span>` },
      { key: 'hour', label: 'Hour', hide: 'md', sortValue: (h) => h.p.currentHour, render: (h) => `<span class="tabular-nums">${String(h.p.currentHour).padStart(2, '0')}:00</span>` },
      { key: 'n', label: 'Result', sortable: true, sortValue: (h) => h.list.length, render: (h) => h.list.length ? `<span class="badge-danger"><span class="dot"></span>${h.list.length} violation${h.list.length === 1 ? '' : 's'}</span>` : '<span class="badge-ok"><span class="dot"></span>Compliant</span>' },
      { key: 'ms', label: 'Latency', hide: 'lg', render: (h) => `<span class="tabular-nums">${h.ms} ms</span>` },
    ],
    onRowClick: (h) => modal.open({
      title: `Evaluation #${h.id} · ${h.p.zone}`,
      sub: fmt.dateTime(h.at),
      size: 'md',
      body: `<dl class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">${[
        ['Hour', `${String(h.p.currentHour).padStart(2, '0')}:00`], ['Noise', `${h.p.noiceLevel} dB`], ['Speed', `${h.p.speed} km/h`],
        ['AQI', h.p.aqi], ['Bin level', `${h.p.binLevel}%`], ['pH', h.p.phLevel],
      ].map(([k, v]) => `<div class="rounded-lg border border-line bg-canvas/60 p-3"><dt class="text-xs text-ink-mute">${k}</dt><dd class="mt-0.5 font-medium tabular-nums text-ink">${esc(v)}</dd></div>`).join('')}</dl>
        <div class="mt-5">${resultHtml(h.list)}</div>`,
      footer: [
        { label: 'Load readings', kind: 'ghost', onClick: () => { setForm(h.p); } },
        { label: 'Close', kind: 'primary' },
      ],
    }),
  });
  $('#btn-clear-hist').addEventListener('click', () => { history = []; renderSummary(); $('#e-result').classList.add('hidden'); });

  /* ----------------------------------------------------------- summary */
  function renderSummary() {
    $('#kpi-rules').textContent = rules.length;
    const z = zonesOf();
    $('#kpi-zones').textContent = z.length;
    $('#kpi-zones-foot').textContent = z.slice(0, 3).join(', ') + (z.length > 3 ? '…' : '') || ' ';
    $('#kpi-evals').textContent = history.length;
    const last = history[0];
    $('#kpi-last').textContent = last ? (last.list.length ? `${last.list.length} violation${last.list.length === 1 ? '' : 's'}` : 'Compliant') : '—';
    $('#kpi-last').className = `kpi-value ${last ? (last.list.length ? 'text-rose-300' : 'text-emerald-300') : ''}`;
    $('#kpi-last-foot').textContent = last ? `${last.p.zone} · ${fmt.time(last.at)}` : 'no evaluation yet';
    histTable.setRows(history);
  }

  /* ---------------------------------------------------------------- load */
  async function load() {
    try {
      const r = await api.get('/policy');
      rules = Array.isArray(r.json) ? r.json : [];
      $('#e-zones').innerHTML = zonesOf().map((z) => `<option value="${esc(z)}">`).join('');
      ruleTable.setRows(rules);
      renderSummary();
    } catch (e) {
      ruleTable.setError(e.message, load);
    }
  }

  /* --------------------------------------------------------- new rule */
  const ruleForm = $('#form-rule');
  const dsl = $('#r-dsl');
  const preview = () => {
    const v = dsl.value.trim();
    $('#r-preview').innerHTML = v ? dslChips(v) : '';
  };
  dsl.addEventListener('input', preview);
  $('#btn-open-rule').addEventListener('click', () => {
    ruleForm.reset(); preview();
    $('#r-error').classList.add('hidden');
    openDialog('modal-rule');
  });

  ruleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = formData(ruleForm);
    const err = $('#r-error');
    const fail = (m) => { err.textContent = m; err.classList.remove('hidden'); };
    err.classList.add('hidden');
    if (!f.ruleId || !f.ruleName || !f.dslExpression) return fail('Complete every field.');
    const unknown = parseDsl(f.dslExpression).find((c) => !KEYS[c.key] || !c.value);
    if (unknown) return fail(`Condition “${unknown.key}${unknown.value ? ':' + unknown.value : ''}” is not valid. Use KEY:value.`);
    busy($('#r-submit'), true, 'Validating…');
    try {
      await api.post('/policy/add', { ruleId: f.ruleId, ruleName: f.ruleName, dslExpression: f.dslExpression });
      closeDialog('modal-rule');
      toast(`Rule ${f.ruleId} passed server validation (not stored: the backend has no persistence yet).`, 'info', 6500);
      await load();
    } catch (ex) {
      fail(ex.message);
    } finally {
      busy($('#r-submit'), false);
    }
  });

  SC.onRefresh(async () => { await load(); toast('Rules refreshed', 'info', 1500); });
  ruleTable.setLoading();
  renderSummary();
  load();
})();
