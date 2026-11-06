/* Lightning page – GET /lights/all, POST /lights/add */
(() => {
  'use strict';
  const { $, esc, icon, api, fmt, toast, modal, openDialog, closeDialog, formData, busy, DataTable } = SC;

  let lights = [];
  let filter = 'all';

  /* ----------------------------------------------------------- helpers */
  function classify(status) {
    const s = String(status || '').toUpperCase();
    if (s === 'ON') return { key: 'on', label: 'ON', factor: 1 };
    if (s.startsWith('DIM')) {
      const pct = parseInt((s.match(/(\d+)\s*%/) || [])[1] || '50', 10);
      return { key: 'dim', label: `Dimmed ${pct}%`, factor: pct / 100 };
    }
    if (s === 'OFF') return { key: 'off', label: 'OFF', factor: 0 };
    return { key: 'unk', label: status || 'Unknown', factor: 0 };
  }
  const BADGE = { on: 'badge-ok', dim: 'badge-warn', off: 'badge-danger', unk: 'badge-mute' };
  const BAR = { on: 'bg-emerald-500', dim: 'bg-amber-400', off: 'bg-rose-500' };
  const enrich = (l) => ({ ...l, st: classify(l.operationalStatus) });
  const activeWatts = (l) => l.wattage * l.st.factor;

  const statusBadge = (l) => `<span class="${BADGE[l.st.key]}"><span class="dot"></span>${esc(l.st.label)}</span>`;

  /* ---------------------------------------------------- fixture models */
  const modelRows = () => {
    const m = new Map();
    lights.forEach((l) => {
      const k = l.sharedHashCode || l.model;
      if (!m.has(k)) m.set(k, { ref: k, model: l.model, wattage: l.wattage, bulbType: l.bulbType, poles: 0 });
      m.get(k).poles += 1;
    });
    return [...m.values()];
  };
  const modelsTable = new DataTable({
    el: '#models-table', pageSize: 6, empty: 'No fixture models yet.',
    columns: [
      { key: 'model', label: 'Model', sortable: true, render: (m) => `<span class="font-medium text-ink">${esc(m.model)}</span>` },
      { key: 'wattage', label: 'Wattage', sortable: true, render: (m) => `<span class="tabular-nums">${fmt.num(m.wattage, 0)} W</span>` },
      { key: 'bulbType', label: 'Bulb', hide: 'sm', render: (m) => esc(m.bulbType) },
      { key: 'poles', label: 'Poles', sortable: true, render: (m) => `<span class="tabular-nums">${m.poles}</span>` },
      { key: 'ref', label: 'Shared ref', hide: 'md', render: (m) => `<span class="font-mono text-xs text-ink-mute">${esc(m.ref)}</span>` },
    ],
  });

  /* -------------------------------------------------------- main table */
  const table = new DataTable({
    el: '#light-table', search: '#light-search', pageSize: 8, empty: 'No street lights registered.',
    defaultSort: { key: 'poleId', dir: 'asc' },
    searchText: (l) => `${l.poleId} ${l.street} ${l.model} ${l.bulbType} ${l.operationalStatus}`,
    columns: [
      { key: 'poleId', label: 'Pole', sortable: true, render: (l) => `<span class="flex items-center gap-2 font-mono text-xs text-ink"><span class="${l.st.key === 'off' ? 'text-rose-300' : l.st.key === 'dim' ? 'text-amber-300' : 'text-emerald-300'}">${icon('bolt', 'h-4 w-4')}</span>${esc(l.poleId)}</span>` },
      { key: 'street', label: 'Street', sortable: true, render: (l) => `<span class="text-ink">${esc(l.street)}</span>` },
      { key: 'st', label: 'Status', sortable: true, sortValue: (l) => l.st.label, render: statusBadge },
      { key: 'model', label: 'Model', sortable: true, hide: 'sm', render: (l) => esc(l.model) },
      { key: 'wattage', label: 'Wattage', sortable: true, hide: 'md', render: (l) => `<span class="tabular-nums">${fmt.num(l.wattage, 0)} W</span>` },
      { key: 'bulbType', label: 'Bulb', sortable: true, hide: 'lg', render: (l) => esc(l.bulbType) },
      { key: 'sharedHashCode', label: 'Shared ref', hide: 'xl', render: (l) => `<span class="font-mono text-xs text-ink-mute">${esc(l.sharedHashCode)}</span>` },
    ],
    onRowClick: showPole,
  });

  function showPole(l) {
    const shared = lights.filter((x) => x.sharedHashCode === l.sharedHashCode && x.poleId !== l.poleId);
    const row = (k, v) => `<div><dt class="field-label">${k}</dt><dd class="text-sm text-ink">${v}</dd></div>`;
    modal.open({
      title: l.poleId,
      sub: l.street,
      body: `<dl class="grid grid-cols-2 gap-x-4 gap-y-4">
          ${row('Status', statusBadge(l))}
          ${row('Draw now', `<span class="tabular-nums">${fmt.num(activeWatts(l), 0)} W</span>`)}
          ${row('Model', esc(l.model))}
          ${row('Rated wattage', `<span class="tabular-nums">${fmt.num(l.wattage, 0)} W</span>`)}
          ${row('Bulb type', esc(l.bulbType))}
          ${row('Shared ref', `<span class="font-mono text-xs">${esc(l.sharedHashCode)}</span>`)}
        </dl>
        <div class="mt-5 rounded-lg border border-line bg-canvas/60 p-4 text-sm text-ink-soft">
          <p class="field-label">Shared fixture definition</p>
          ${shared.length
            ? `Model <strong class="text-ink">${esc(l.model)}</strong> is shared with ${shared.length} other pole${shared.length === 1 ? '' : 's'}:
               <span class="mt-2 flex flex-wrap gap-1.5">${shared.map((s) => `<span class="badge-mute font-mono">${esc(s.poleId)}</span>`).join('')}</span>`
            : 'This pole is the only one using this fixture model.'}
        </div>`,
      footer: [{ label: 'Close', kind: 'primary' }],
    });
  }

  /* ------------------------------------------------------ summary views */
  function renderSummary() {
    const n = (k) => lights.filter((l) => l.st.key === k).length;
    const models = modelRows();
    $('#kpi-poles').textContent = lights.length;
    $('#kpi-poles-foot').textContent = `${n('on')} on · ${n('dim')} dimmed`;
    $('#kpi-load').innerHTML = `${fmt.num(lights.reduce((s, l) => s + activeWatts(l), 0), 0)}<span class="ml-1 text-sm font-medium text-ink-mute">W</span>`;
    $('#kpi-off').textContent = n('off');
    $('#kpi-models').textContent = models.length;
    $('#kpi-models-foot').textContent = lights.length ? `serving ${lights.length} poles` : ' ';

    const total = lights.length || 1;
    $('#fleet-bar').innerHTML = ['on', 'dim', 'off'].map((k) => n(k) ? `<div class="${BAR[k]} h-full" style="width:${(n(k) / total) * 100}%"></div>` : '').join('');
    $('#fleet-legend').innerHTML = [['on', 'On', 'text-emerald-300'], ['dim', 'Dimmed', 'text-amber-300'], ['off', 'Off', 'text-rose-300']].map(([k, label, c]) =>
      `<li class="rounded-lg border border-line bg-canvas/50 p-3"><p class="text-xs text-ink-mute">${label}</p><p class="mt-1 text-xl font-semibold tabular-nums ${c}">${n(k)}</p></li>`).join('');
    modelsTable.setRows(models);
  }

  function applyFilter() {
    table.setFilter(filter === 'all' ? null : (l) => l.st.key === filter);
    document.querySelectorAll('#status-filter button').forEach((b) => {
      const on = b.dataset.f === filter;
      b.className = `rounded-md px-2.5 py-1.5 font-medium transition ${on ? 'bg-brand-500/15 text-brand-300' : 'text-ink-soft hover:text-ink'}`;
      b.setAttribute('aria-pressed', on);
    });
  }
  $('#status-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (b) { filter = b.dataset.f; applyFilter(); }
  });

  /* --------------------------------------------------------------- load */
  async function load() {
    try {
      const r = await api.get('/lights/all');
      lights = (Array.isArray(r.json) ? r.json : []).map(enrich);
      renderSummary();
      table.setRows(lights);
      applyFilter();
    } catch (e) {
      table.setError(e.message, load);
      modelsTable.setError(e.message, load);
    }
  }

  /* ---------------------------------------------------------- add form */
  const form = $('#form-add-light');
  const modelInput = $('#al-model'), wattInput = $('#al-watt'), bulbInput = $('#al-bulb');

  function syncModel() {
    const hit = lights.find((l) => l.model === modelInput.value.trim());
    wattInput.readOnly = bulbInput.readOnly = !!hit;
    if (hit) {
      wattInput.value = hit.wattage; bulbInput.value = hit.bulbType;
      $('#al-model-hint').textContent = `Existing model: the shared definition (${fmt.num(hit.wattage, 0)} W, ${hit.bulbType}) is reused.`;
    } else {
      $('#al-model-hint').textContent = 'Choose an existing model to reuse its shared definition, or enter a new one.';
    }
  }
  modelInput.addEventListener('input', syncModel);

  $('#btn-open-add').addEventListener('click', () => {
    const next = lights.reduce((m, l) => Math.max(m, parseInt((l.poleId.match(/(\d+)$/) || [])[1] || '0', 10)), 0) + 1;
    form.reset();
    $('#al-pole').value = `POL-COL-MAIN-${String(next).padStart(3, '0')}`;
    $('#al-models').innerHTML = [...new Set(lights.map((l) => l.model))].map((m) => `<option value="${esc(m)}">`).join('');
    wattInput.readOnly = bulbInput.readOnly = false;
    syncModel();
    $('#al-error').classList.add('hidden');
    openDialog('modal-add-light');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = formData(form);
    const err = $('#al-error');
    const fail = (m) => { err.textContent = m; err.classList.remove('hidden'); };
    err.classList.add('hidden');
    const wattage = parseFloat(f.wattage);
    if (!f.poleId || !f.street || !f.model || !f.bulbType) return fail('Complete every field.');
    if (!(wattage > 0)) return fail('Wattage must be greater than 0.');
    if (lights.some((l) => l.poleId.toLowerCase() === f.poleId.toLowerCase())) return fail(`Pole ${f.poleId} already exists.`);
    busy($('#al-submit'), true, 'Adding…');
    try {
      await api.post('/lights/add', { poleId: f.poleId, street: f.street, operationalStatus: f.operationalStatus, model: f.model, wattage, bulbType: f.bulbType });
      closeDialog('modal-add-light');
      toast(`Pole ${f.poleId} added`, 'ok');
      await load();
    } catch (ex) {
      fail(ex.message);
    } finally {
      busy($('#al-submit'), false);
    }
  });

  SC.onRefresh(async () => { await load(); toast('Street lights refreshed', 'info', 1500); });
  table.setLoading(); modelsTable.setLoading();
  load();
})();
