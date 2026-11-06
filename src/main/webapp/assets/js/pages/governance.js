/* Governance page – POST /govern/complain */
(() => {
  'use strict';
  const { $, esc, icon, api, fmt, toast, modal, formData, busy, DataTable } = SC;

  const HANDLERS = ['Local Staff', 'Supervisor', 'City Manager'];
  const TONE = { 'Local Staff': 'badge-info', 'Supervisor': 'badge-warn', 'City Manager': 'badge-danger' };
  const TEXT = { 'Local Staff': 'text-sky-300', 'Supervisor': 'text-amber-300', 'City Manager': 'text-rose-300' };

  // Typical first handler per issue type (mirrors the chain configured in GovernanceService).
  const ISSUES = [
    { v: 'GARBAGE_COLLECTION_DELAY', by: 'Local Staff' },
    { v: 'STREET_LIGHT_OUTAGE', by: 'Local Staff' },
    { v: 'WATER_SUPPLY_LEAK', by: 'Supervisor' },
    { v: 'TRAFFIC_SIGNAL_MALFUNCTION', by: 'Supervisor' },
    { v: 'PARK_FACILITY_DAMAGE', by: 'Supervisor' },
    { v: 'MAJOR_GRID_FAILURE', by: 'City Manager' },
    { v: 'PUBLIC_SAFETY_HAZARD', by: 'City Manager' },
  ];
  const pretty = (s) => { const t = String(s).toLowerCase().replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };

  const SNAP = 'sc360.governance.snapshot';
  let cases = [];
  let selected = 'all';
  let latestForm = null;

  /* ------------------------------------------------------- log → cases */
  function buildCases(lines) {
    const out = [];
    let cur = [];
    lines.forEach((line) => {
      const m = String(line).match(/^\[(.+?)\]\s*(.*)$/);
      const entry = { handler: m ? m[1] : 'System', text: m ? m[2] : String(line), raw: String(line) };
      cur.push(entry);
      const handled = entry.text.match(/^Handled complaint from (.+?) regarding ([A-Z_]+) at (.*)$/);
      if (handled || entry.handler === 'Error') {
        const esc1 = cur.find((c) => /^Issue '/.test(c.text));
        const issue = handled ? handled[2] : (esc1?.text.match(/^Issue '([A-Z_]+)'/)?.[1] || 'UNKNOWN');
        out.push({
          no: out.length + 1,
          resident: handled ? handled[1] : '—',
          issue,
          location: handled ? handled[3] : '—',
          resolvedBy: handled ? entry.handler : null,
          status: handled ? 'Resolved' : 'Unresolved',
          escalations: cur.filter((c) => /Escalating/.test(c.text)).length,
          trail: cur,
        });
        cur = [];
      }
    });
    return out;
  }

  /* -------------------------------------------------------- route view */
  function routeHtml(c) {
    const reached = new Set(c.trail.map((t) => t.handler));
    return `<ol class="flex flex-col items-stretch gap-3 md:flex-row md:items-center">${HANDLERS.map((h, i) => {
      const resolved = c.resolvedBy === h;
      const hit = reached.has(h);
      const state = resolved ? 'resolved' : hit ? 'escalated' : 'idle';
      const ring = resolved ? 'border-emerald-500/50 bg-emerald-500/10' : hit ? 'border-amber-500/40 bg-amber-500/5' : 'border-line bg-canvas/50 opacity-60';
      const label = resolved ? '<span class="badge-ok">Resolved</span>' : hit ? '<span class="badge-warn">Escalated</span>' : '<span class="badge-mute">Not reached</span>';
      return `<li class="flex flex-1 items-center gap-3" data-state="${state}">
        <div class="min-w-0 flex-1 rounded-xl border ${ring} p-4">
          <div class="flex items-center justify-between gap-2"><span class="text-xs font-semibold uppercase tracking-wider ${TEXT[h]}">Tier ${i + 1}</span>${label}</div>
          <p class="mt-2 text-sm font-medium text-ink">${h}</p>
        </div>
        ${i < HANDLERS.length - 1 ? `<span class="hidden text-ink-mute md:block">${icon('chev', 'h-5 w-5')}</span>` : ''}
      </li>`;
    }).join('')}</ol>`;
  }

  function traceHtml(c) {
    return c.trail.map((t) => {
      const esc2 = /Escalating/.test(t.text);
      const err = t.handler === 'Error';
      return `<li class="flex gap-3">
        <span class="mt-0.5 shrink-0 ${err ? 'text-rose-300' : esc2 ? 'text-amber-300' : 'text-emerald-300'}">${icon(err ? 'alert' : esc2 ? 'chev' : 'check', 'h-4 w-4')}</span>
        <span class="min-w-0"><span class="font-medium ${TEXT[t.handler] || 'text-ink'}">${esc(t.handler)}</span> <span class="text-ink-soft">${esc(t.text)}</span></span></li>`;
    }).join('');
  }

  function showLatest(c, form) {
    $('#route').innerHTML = routeHtml(c);
    $('#trace').innerHTML = traceHtml(c);
    $('#route-sub').textContent = `Case #${c.no} · ${pretty(c.issue)} · ${c.resolvedBy ? `resolved by ${c.resolvedBy}` : 'unresolved'}${form ? ` · ${form.name}` : ''}`;
  }

  /* ------------------------------------------------------------- table */
  const table = new DataTable({
    el: '#case-table', search: '#case-search', pageSize: 8,
    empty: 'No complaints loaded yet. Submit one using the form.',
    defaultSort: { key: 'no', dir: 'desc' },
    searchText: (c) => `${c.resident} ${c.location} ${c.issue} ${c.resolvedBy || ''}`,
    columns: [
      { key: 'no', label: 'Case', sortable: true, render: (c) => `<span class="font-mono text-xs text-ink-mute">#${String(c.no).padStart(3, '0')}</span>` },
      { key: 'resident', label: 'Resident', sortable: true, render: (c) => `<span class="font-medium text-ink">${esc(c.resident)}</span>` },
      { key: 'location', label: 'Location', sortable: true, hide: 'sm', render: (c) => esc(c.location) },
      { key: 'issue', label: 'Issue', sortable: true, render: (c) => `<span class="badge-mute">${esc(pretty(c.issue))}</span>` },
      { key: 'resolvedBy', label: 'Resolved by', sortable: true, render: (c) => c.resolvedBy ? `<span class="${TONE[c.resolvedBy] || 'badge-mute'}">${esc(c.resolvedBy)}</span>` : '<span class="badge-danger">Unresolved</span>' },
      { key: 'escalations', label: 'Escalations', sortable: true, hide: 'md', render: (c) => `<span class="tabular-nums">${c.escalations}</span>` },
    ],
    onRowClick: (c) => modal.open({
      title: `Case #${String(c.no).padStart(3, '0')} · ${pretty(c.issue)}`,
      sub: `${c.resident} · ${c.location}`,
      size: 'lg',
      body: `${routeHtml(c)}<p class="field-label mt-6">Handling trace</p><ol class="space-y-2 text-sm">${traceHtml(c)}</ol>`,
      footer: [{ label: 'Close', kind: 'primary' }],
    }),
  });

  function applyFilter() {
    table.setFilter(selected === 'all' ? null : (c) => c.resolvedBy === selected);
    document.querySelectorAll('#case-filter button').forEach((b) => {
      const on = b.dataset.f === selected;
      b.className = `rounded-md px-2.5 py-1.5 font-medium transition ${on ? 'bg-brand-500/15 text-brand-300' : 'text-ink-soft hover:text-ink'}`;
      b.setAttribute('aria-pressed', on);
    });
  }
  $('#case-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (b) { selected = b.dataset.f; applyFilter(); }
  });

  /* --------------------------------------------------------------- KPIs */
  function renderKpis(at) {
    const n = (h) => cases.filter((c) => c.resolvedBy === h).length;
    $('#kpi-total').textContent = cases.length;
    $('#kpi-local').textContent = n('Local Staff');
    $('#kpi-sup').textContent = n('Supervisor');
    $('#kpi-mgr').textContent = n('City Manager');
    $('#kpi-total-foot').textContent = cases.length ? `synced ${fmt.time(at)}` : 'no complaints loaded';
    $('#cases-sub').textContent = cases.length
      ? `Rebuilt from the handling log returned by the last submission (${fmt.time(at)}).`
      : 'The API returns the full handling log with each submission.';
  }

  function ingest(lines, at) {
    cases = buildCases(lines);
    renderKpis(at);
    table.setRows(cases);
    return cases[cases.length - 1];
  }

  /* --------------------------------------------------------------- form */
  const typeSel = $('#c-type');
  typeSel.innerHTML = ISSUES.map((i) => `<option value="${i.v}">${pretty(i.v)}</option>`).join('');
  const hint = () => {
    const i = ISSUES.find((x) => x.v === typeSel.value);
    $('#c-hint').innerHTML = i ? `Typically resolved by <span class="${TEXT[i.by]} font-medium">${i.by}</span>.` : '';
  };
  typeSel.addEventListener('change', hint); hint();

  const form = $('#form-complaint');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = formData(form);
    const err = $('#c-error');
    err.classList.add('hidden');
    const missing = ['name', 'location', 'issueType', 'complaint'].find((k) => !f[k]);
    if (missing) { err.textContent = 'Please complete every field before submitting.'; err.classList.remove('hidden'); return; }
    busy($('#c-submit'), true, 'Submitting…');
    try {
      const r = await api.post('/govern/complain', f);
      const lines = Array.isArray(r.json) ? r.json : [];
      const c = ingest(lines, new Date());
      try { sessionStorage.setItem(SNAP, JSON.stringify({ at: Date.now(), lines })); } catch (_) { /* storage unavailable */ }
      if (c) showLatest(c, f);
      toast(c?.resolvedBy ? `Case #${c.no} resolved by ${c.resolvedBy}` : 'Complaint submitted', 'ok');
      form.reset(); hint();
    } catch (ex) {
      err.textContent = ex.message; err.classList.remove('hidden');
      toast(`Submission failed: ${ex.message}`, 'err');
    } finally {
      busy($('#c-submit'), false);
    }
  });
  form.addEventListener('reset', () => setTimeout(hint));

  /* ------------------------------------------------------------- start */
  $('#route').innerHTML = routeHtml({ trail: [], resolvedBy: null });
  $('#trace').innerHTML = '<li class="text-ink-mute">No handling trace yet.</li>';
  try {
    const snap = JSON.parse(sessionStorage.getItem(SNAP));
    if (snap && Array.isArray(snap.lines)) { const c = ingest(snap.lines, new Date(snap.at)); if (c) showLatest(c); }
  } catch (_) { /* ignore */ }
  applyFilter();
  SC.onRefresh(async () => toast('Case history refreshes when a complaint is submitted.', 'info'));
})();
