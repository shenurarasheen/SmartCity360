/* Telemeter page – /telemeter/{encrypt,decrypt,compress,decompress,auth} */
(() => {
  'use strict';
  const { $, esc, icon, api, fmt, toast, modal, copyText, DataTable } = SC;

  const OPS = [
    { id: 'encrypt',    label: 'Encrypt',      path: '/telemeter/encrypt',    icon: 'lock',     tone: 'text-emerald-300 bg-emerald-500/10 ring-emerald-500/30', desc: 'Wrap the stream in the encryption layer.' },
    { id: 'decrypt',    label: 'Decrypt',      path: '/telemeter/decrypt',    icon: 'unlock',   tone: 'text-amber-300 bg-amber-500/10 ring-amber-500/30',     desc: 'Read the stream through the decryption layer.' },
    { id: 'compress',   label: 'Compress',     path: '/telemeter/compress',   icon: 'compress', tone: 'text-sky-300 bg-sky-500/10 ring-sky-500/30',           desc: 'Wrap the stream in the compression layer.' },
    { id: 'decompress', label: 'Decompress',   path: '/telemeter/decompress', icon: 'expand',   tone: 'text-sky-300 bg-sky-500/10 ring-sky-500/30',           desc: 'Read the stream through the decompression layer.' },
    { id: 'auth',       label: 'Authenticate', path: '/telemeter/auth',       icon: 'key',      tone: 'text-brand-300 bg-brand-500/10 ring-brand-500/30',     desc: 'Attach the gateway token and save the payload.' },
  ];
  const byId = Object.fromEntries(OPS.map((o) => [o.id, o]));
  const PIPELINE = ['compress', 'encrypt', 'auth'];

  const KEY = 'sc360.telemeter.log';
  let log = [];
  try { log = (JSON.parse(sessionStorage.getItem(KEY)) || []).map((r) => ({ ...r, at: new Date(r.at) })); } catch (_) { log = []; }
  let seq = log.reduce((m, r) => Math.max(m, r.id), 0);
  let latest = log[0] || null;
  let running = false;

  /* ------------------------------------------------------------- layers */
  const LAYERS = [
    { name: 'Authentication', re: /AUTH</g, tone: 'badge-info' },
    { name: 'Encryption', re: /ENC\(/g, tone: 'badge-ok' },
    { name: 'Compression', re: /ZIP\[/g, tone: 'badge-warn' },
  ];
  const layerChips = (payload) => LAYERS.map((l) => {
    const n = (payload.match(l.re) || []).length;
    return n ? `<span class="${l.tone}"><span class="dot"></span>${l.name}${n > 1 ? ` ×${n}` : ''}</span>` : `<span class="badge-mute opacity-60">${l.name}</span>`;
  }).join('');

  /* -------------------------------------------------------------- tiles */
  $('#ops-grid').innerHTML = OPS.map((o) => `
    <button type="button" data-op="${o.id}" class="group flex items-start gap-3 rounded-xl border border-line bg-canvas/50 p-4 text-left transition hover:border-brand-500/50 hover:bg-raised disabled:opacity-60">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${o.tone}">${icon(o.icon, 'h-5 w-5')}</span>
      <span class="min-w-0">
        <span class="block text-sm font-semibold text-ink">${o.label}</span>
        <span class="mt-0.5 block text-xs leading-relaxed text-ink-mute">${o.desc}</span>
        <span class="mt-2 block truncate font-mono text-[11px] text-ink-mute group-hover:text-brand-300">GET ${o.path}</span>
      </span>
    </button>`).join('');

  /* -------------------------------------------------------------- table */
  const table = new DataTable({
    el: '#log-table',
    search: '#log-search',
    pageSize: 8,
    empty: 'No transmissions yet. Run an operation above.',
    defaultSort: { key: 'id', dir: 'desc' },
    searchText: (r) => `${r.op} ${r.path} ${r.payload} ${r.ok ? 'ok' : 'failed'}`,
    columns: [
      { key: 'id', label: '#', sortable: true, render: (r) => `<span class="font-mono text-xs text-ink-mute">${r.id}</span>` },
      { key: 'at', label: 'Time', sortable: true, sortValue: (r) => +r.at, render: (r) => `<span class="tabular-nums">${fmt.time(r.at)}</span>` },
      { key: 'op', label: 'Operation', sortable: true, render: (r) => `<span class="font-medium text-ink">${esc(byId[r.op]?.label || r.op)}</span>` },
      { key: 'path', label: 'Endpoint', hide: 'md', render: (r) => `<span class="font-mono text-xs">${esc(r.path)}</span>` },
      { key: 'ok', label: 'Status', sortable: true, sortValue: (r) => (r.ok ? 1 : 0), render: (r) => r.ok ? `<span class="badge-ok"><span class="dot"></span>${r.status}</span>` : `<span class="badge-danger"><span class="dot"></span>${r.status || 'ERR'}</span>` },
      { key: 'ms', label: 'Latency', sortable: true, hide: 'sm', render: (r) => `<span class="tabular-nums">${r.ms} ms</span>` },
      { key: 'payload', label: 'Payload', render: (r) => `<span class="block max-w-[12rem] truncate font-mono text-xs text-brand-300 lg:max-w-xs">${esc(r.payload)}</span>` },
    ],
    onRowClick: (r) => showDetail(r),
  });

  function showDetail(r) {
    const body = `
      <dl class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div><dt class="field-label">Operation</dt><dd class="text-ink">${esc(byId[r.op]?.label || r.op)}</dd></div>
        <div><dt class="field-label">Status</dt><dd>${r.ok ? `<span class="badge-ok">${r.status} OK</span>` : `<span class="badge-danger">${r.status || 'Network error'}</span>`}</dd></div>
        <div class="col-span-2"><dt class="field-label">Request</dt><dd class="font-mono text-xs text-ink-soft">GET ${esc(api.base + r.path)}</dd></div>
        <div><dt class="field-label">Latency</dt><dd class="tabular-nums text-ink">${r.ms} ms</dd></div>
        <div><dt class="field-label">Received</dt><dd class="text-ink">${esc(fmt.dateTime(r.at))}</dd></div>
      </dl>
      <p class="field-label mt-5">${r.ok ? 'Payload' : 'Error'}</p>
      <div class="code ${r.ok ? '' : 'text-rose-300'}">${esc(r.payload)}</div>
      ${r.ok ? `<p class="field-label mt-5">Layers</p><div class="flex flex-wrap gap-2">${layerChips(r.payload)}</div>` : ''}`;
    modal.open({
      title: `${byId[r.op]?.label || r.op} · transmission #${r.id}`,
      sub: r.path,
      body,
      footer: [
        { label: 'Copy payload', kind: 'ghost', keepOpen: true, onClick: () => copyText(r.payload) },
        { label: 'Close', kind: 'primary' },
      ],
    });
  }

  /* ------------------------------------------------------------- render */
  function renderSummary() {
    $('#kpi-ops').textContent = log.length;
    if (!log.length) {
      $('#kpi-last').textContent = '—'; $('#kpi-last-at').textContent = 'no calls yet';
      $('#kpi-latency').textContent = '—'; $('#kpi-rate').textContent = '—'; $('#kpi-rate-foot').textContent = 'no calls yet';
    } else {
      const last = log[0];
      const okCount = log.filter((r) => r.ok).length;
      $('#kpi-last').textContent = byId[last.op]?.label || last.op;
      $('#kpi-last-at').textContent = fmt.time(last.at);
      $('#kpi-latency').textContent = `${last.ms} ms`;
      $('#kpi-rate').textContent = `${Math.round((okCount / log.length) * 100)}%`;
      $('#kpi-rate-foot').textContent = `${okCount} of ${log.length} succeeded`;
    }
    const lastOk = log.find((r) => r.ok);
    const box = $('#payload-box');
    if (lastOk) {
      latest = lastOk;
      box.className = 'code min-h-[5.5rem]';
      box.textContent = lastOk.payload;
      $('#payload-meta').textContent = `${byId[lastOk.op]?.label} · ${fmt.time(lastOk.at)} · ${lastOk.ms} ms`;
      $('#btn-copy-payload').disabled = false;
      $('#layers').innerHTML = layerChips(lastOk.payload);
    } else {
      box.className = 'code min-h-[5.5rem] text-ink-mute';
      box.textContent = 'No payload yet.';
      $('#payload-meta').textContent = 'Run an operation to see the stream output.';
      $('#btn-copy-payload').disabled = true;
      $('#layers').innerHTML = LAYERS.map((l) => `<span class="badge-mute opacity-60">${l.name}</span>`).join('');
    }
    table.setRows(log);
  }
  const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(log.slice(0, 50))); } catch (_) { /* storage unavailable */ } };

  /* ---------------------------------------------------------------- run */
  async function run(id) {
    const op = byId[id];
    const entry = { id: ++seq, at: new Date(), op: id, path: op.path, ok: false, status: 0, ms: 0, payload: '' };
    try {
      const r = await api.get(op.path);
      Object.assign(entry, { ok: true, status: r.status, ms: r.ms, payload: r.text });
    } catch (e) {
      Object.assign(entry, { status: e.response?.status || 0, ms: e.response?.ms || 0, payload: e.message });
    }
    log.unshift(entry);
    log = log.slice(0, 50);
    persist();
    renderSummary();
    return entry;
  }

  function setRunning(on) {
    running = on;
    document.querySelectorAll('[data-op], #btn-pipeline').forEach((b) => { b.disabled = on; });
  }

  $('#ops-grid').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-op]');
    if (!b || running) return;
    setRunning(true);
    const r = await run(b.dataset.op);
    setRunning(false);
    toast(r.ok ? `${byId[r.op].label} completed in ${r.ms} ms` : `${byId[r.op].label} failed: ${r.payload}`, r.ok ? 'ok' : 'err');
  });

  $('#btn-pipeline').addEventListener('click', async () => {
    if (running) return;
    setRunning(true);
    for (const id of PIPELINE) {
      const r = await run(id);
      if (!r.ok) { toast(`Pipeline stopped at ${byId[id].label}: ${r.payload}`, 'err'); setRunning(false); return; }
    }
    setRunning(false);
    toast('Secure pipeline completed: compress → encrypt → authenticate', 'ok');
  });

  $('#btn-copy-payload').addEventListener('click', () => latest && copyText(latest.payload));
  $('#btn-clear-log').addEventListener('click', async () => {
    if (!log.length) return;
    const ok = await modal.confirm({ title: 'Clear transmission log?', message: 'This clears the log shown in this browser only. Server-side stream state is not affected.', confirmLabel: 'Clear log', danger: true });
    if (!ok) return;
    log = []; persist(); renderSummary();
  });

  SC.onRefresh(async () => { renderSummary(); toast('View refreshed', 'info', 1500); });
  renderSummary();
})();
