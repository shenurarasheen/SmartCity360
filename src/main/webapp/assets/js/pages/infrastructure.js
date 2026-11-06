/* Infrastructure page – /infra/{display,total-consumption,shutdown,logs,add} */
(() => {
  'use strict';
  const { $, $$, esc, icon, api, fmt, toast, modal, openDialog, closeDialog, formData, busy, DataTable } = SC;

  const state = { roots: [], zones: [], buildings: [], logs: [], offline: new Set(), cityLoad: 0 };

  /* ------------------------------------------------ parse /infra/display */
  // The endpoint returns an HTML fragment. It is parsed into an inert document and rebuilt
  // from text nodes only, so names entered by users can never inject markup into the page.
  const stripLead = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  function parseTree(html) {
    const doc = new DOMParser().parseFromString(`<ul>${html}</ul>`, 'text/html');
    const zones = [], buildings = [];
    const walk = (li, depth, parent) => {
      if (li.classList.contains('folder')) {
        const strong = Array.from(li.children).find((c) => c.tagName === 'STRONG');
        let own = '';
        li.childNodes.forEach((n) => { if (n.nodeType === Node.TEXT_NODE) own += n.textContent; });
        const m = own.match(/\(([^()]+)\)\s*$/);
        const name = stripLead(strong ? strong.textContent : 'Zone');
        const zone = { kind: 'zone', id: m ? m[1] : name, name, depth, parent, children: [], load: null };
        zones.push(zone);
        const ul = Array.from(li.children).find((c) => c.tagName === 'UL');
        if (ul) Array.from(ul.children).forEach((c) => { if (c.tagName === 'LI') zone.children.push(walk(c, depth + 1, zone)); });
        return zone;
      }
      const badge = li.querySelector('.badge');
      const kwhMatch = (badge ? badge.textContent : '').match(/([\d.]+)\s*kWh/i);
      const name = stripLead(Array.from(li.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join(''));
      const b = { kind: 'building', name, kwh: kwhMatch ? parseFloat(kwhMatch[1]) : 0, parent };
      buildings.push(b);
      return b;
    };
    const roots = Array.from(doc.body.firstElementChild.children).filter((c) => c.tagName === 'LI').map((li) => walk(li, 0, null));
    return { roots, zones, buildings };
  }

  const parseLogs = (lines) => lines.map((line, i) => {
    const m = String(line).match(/\[(.+?)\]\s*Power successfully cut off for:\s*(.+?)\s*\(ID:\s*(.+?),\s*TYPE:\s*(.+?)\)/);
    return m ? { i: i + 1, kind: m[1], name: m[2], id: m[3], type: m[4], raw: line } : { i: i + 1, kind: 'Event', name: String(line), id: '', type: '', raw: line };
  });

  const isOffline = (zone) => state.offline.has(zone.id);
  const parentOf = (n) => n.parent;

  /* ---------------------------------------------------------- tree view */
  function renderNode(n) {
    if (n.kind === 'building') {
      const off = n.parent && isOffline(n.parent);
      return `<li class="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-raised/60">
        <span class="text-ink-mute">${icon('building', 'h-4 w-4')}</span>
        <span class="min-w-0 flex-1 truncate text-sm text-ink-soft">${esc(n.name)}</span>
        <span class="font-mono text-xs tabular-nums ${off ? 'text-ink-mute line-through' : 'text-ink-soft'}">${fmt.kwh(n.kwh)}</span>
      </li>`;
    }
    const off = isOffline(n);
    return `<li>
      <details open class="group">
        <summary class="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 hover:bg-raised/60 [&::-webkit-details-marker]:hidden">
          <span class="text-ink-mute transition group-open:rotate-90">${icon('chev', 'h-4 w-4')}</span>
          <span class="${off ? 'text-rose-300' : 'text-brand-400'}">${icon('folder', 'h-4 w-4')}</span>
          <span class="min-w-0 truncate text-sm font-medium text-ink">${esc(n.name)}</span>
          <span class="hidden font-mono text-[11px] text-ink-mute sm:inline">${esc(n.id)}</span>
          <span class="ml-auto flex items-center gap-2">
            ${off ? '<span class="badge-danger">Offline</span>' : ''}
            <button type="button" class="btn-ghost btn-sm" data-zone="${esc(n.id)}">Details</button>
          </span>
        </summary>
        <ul class="ml-4 space-y-0.5 border-l border-line pl-3">${n.children.map(renderNode).join('') || '<li class="px-2 py-1.5 text-xs text-ink-mute">Empty zone</li>'}</ul>
      </details>
    </li>`;
  }
  function renderTree() {
    $('#tree').innerHTML = state.roots.length
      ? `<ul class="space-y-0.5">${state.roots.map(renderNode).join('')}</ul>`
      : '<p class="py-10 text-center text-sm text-ink-mute">The hierarchy is empty.</p>';
  }
  $('#tree').addEventListener('click', (e) => {
    const b = e.target.closest('[data-zone]');
    if (!b) return;
    e.preventDefault(); // do not toggle the <details>
    const z = state.zones.find((x) => x.id === b.dataset.zone);
    if (z) showZone(z);
  });
  $('#btn-expand').addEventListener('click', () => $$('#tree details').forEach((d) => { d.open = true; }));
  $('#btn-collapse').addEventListener('click', () => $$('#tree details').forEach((d) => { d.open = false; }));

  /* ---------------------------------------------------------- power log */
  function renderLogs() {
    $('#plog-count').textContent = state.logs.length;
    const rows = [...state.logs].reverse();
    $('#plog').innerHTML = rows.length ? rows.map((l) => {
      const zone = l.kind.toLowerCase().includes('zone');
      return `<li class="flex gap-3 px-4 py-3 sm:px-5">
        <span class="mt-0.5 shrink-0 ${zone ? 'text-rose-300' : 'text-amber-300'}">${icon('power', 'h-4 w-4')}</span>
        <div class="min-w-0 text-sm">
          <p class="text-ink">${esc(l.name)} <span class="${zone ? 'badge-danger' : 'badge-warn'} ml-1 align-middle">${zone ? 'Zone offline' : 'Building offline'}</span></p>
          <p class="mt-0.5 font-mono text-xs text-ink-mute">${l.id ? `${esc(l.id)} · ${esc(l.type)} · ` : ''}#${l.i}</p>
        </div></li>`;
    }).join('') : `<li class="px-5 py-12 text-center text-sm text-ink-mute">No power events recorded.</li>`;
  }

  /* --------------------------------------------------------------- KPIs */
  function renderKpis() {
    const off = state.zones.filter(isOffline).length;
    $('#kpi-load').innerHTML = `${fmt.num(state.cityLoad, 1)}<span class="ml-1 text-sm font-medium text-ink-mute">kWh</span>`;
    $('#kpi-zones').textContent = state.zones.length;
    $('#kpi-zones-foot').textContent = `${state.zones.length - off} online`;
    $('#kpi-buildings').textContent = state.buildings.length;
    const live = state.buildings.filter((b) => !(b.parent && isOffline(b.parent))).length;
    $('#kpi-buildings-foot').textContent = `${live} powered`;
    $('#kpi-offline').textContent = off;
  }

  /* -------------------------------------------------------------- tables */
  const levelName = ['City', 'District', 'Street', 'Sub-zone'];
  const countB = (z) => z.children.reduce((s, c) => s + (c.kind === 'building' ? 1 : countB(c)), 0);
  const zoneTable = new DataTable({
    el: '#zone-table', search: '#zone-search', pageSize: 8, empty: 'No zones available.',
    defaultSort: { key: 'depth', dir: 'asc' },
    searchText: (z) => `${z.name} ${z.id}`,
    columns: [
      { key: 'name', label: 'Zone', sortable: true, render: (z) => `<div class="font-medium text-ink">${esc(z.name)}</div><div class="font-mono text-xs text-ink-mute">${esc(z.id)}</div>` },
      { key: 'depth', label: 'Level', sortable: true, hide: 'sm', render: (z) => esc(levelName[Math.min(z.depth, 3)]) },
      { key: 'buildings', label: 'Buildings', sortable: true, hide: 'md', sortValue: (z) => countB(z), render: (z) => countB(z) },
      { key: 'load', label: 'Load', sortable: true, sortValue: (z) => z.load ?? -1, render: (z) => {
        if (z.load == null) return '<span class="text-ink-mute">—</span>';
        const pct = state.cityLoad > 0 ? Math.min(100, (z.load / state.cityLoad) * 100) : 0;
        return `<div class="min-w-[7rem]"><span class="tabular-nums text-ink">${fmt.kwh(z.load)}</span><div class="mt-1.5 h-1 overflow-hidden rounded-full bg-raised"><div class="h-full rounded-full bg-brand-500" style="width:${pct.toFixed(1)}%"></div></div></div>`;
      } },
      { key: 'status', label: 'Status', sortable: true, sortValue: (z) => (isOffline(z) ? 1 : 0), render: (z) => isOffline(z) ? '<span class="badge-danger"><span class="dot"></span>Offline</span>' : '<span class="badge-ok"><span class="dot"></span>Online</span>' },
      { key: 'act', label: '', th: 'text-right', td: 'text-right whitespace-nowrap', render: (z) => `<button class="btn-ghost btn-sm" data-action="details">Details</button> <button class="btn-danger btn-sm" data-action="shutdown" ${isOffline(z) ? 'disabled' : ''}>${icon('power', 'h-3.5 w-3.5')}Shut down</button>` },
    ],
    onRowClick: (z) => showZone(z),
    onAction: (a, z) => (a === 'details' ? showZone(z) : confirmShutdown(z)),
  });

  const bldTable = new DataTable({
    el: '#bld-table', search: '#bld-search', pageSize: 6, empty: 'No buildings available.',
    searchText: (b) => `${b.name} ${b.parent?.name || ''}`,
    columns: [
      { key: 'name', label: 'Building', sortable: true, render: (b) => `<span class="flex items-center gap-2 font-medium text-ink"><span class="text-ink-mute">${icon('building', 'h-4 w-4')}</span>${esc(b.name)}</span>` },
      { key: 'zone', label: 'Zone', sortable: true, hide: 'sm', sortValue: (b) => b.parent?.name || '', render: (b) => `${esc(b.parent?.name || '—')} <span class="font-mono text-xs text-ink-mute">${esc(b.parent?.id || '')}</span>` },
      { key: 'kwh', label: 'Consumption', sortable: true, render: (b) => `<span class="tabular-nums">${fmt.kwh(b.kwh)}</span>` },
      { key: 'status', label: 'Status', render: (b) => (b.parent && isOffline(b.parent) ? '<span class="badge-danger"><span class="dot"></span>Offline</span>' : '<span class="badge-ok"><span class="dot"></span>Online</span>') },
    ],
  });

  /* ------------------------------------------------------- zone popup */
  async function showZone(z) {
    const kids = z.children.filter((c) => c.kind === 'zone').length;
    const blds = z.children.length - kids;
    const off = isOffline(z);
    const row = (k, v) => `<div><dt class="field-label">${k}</dt><dd class="text-sm text-ink">${v}</dd></div>`;
    const d = modal.open({
      title: z.name,
      sub: z.id,
      body: `<dl class="grid grid-cols-2 gap-x-4 gap-y-4">
        ${row('Level', esc(levelName[Math.min(z.depth, 3)]))}
        ${row('Status', off ? '<span class="badge-danger">Offline</span>' : '<span class="badge-ok">Online</span>')}
        ${row('Parent zone', esc(z.parent ? z.parent.name : '—'))}
        ${row('Contains', `${kids} zone${kids === 1 ? '' : 's'} · ${blds} building${blds === 1 ? '' : 's'}`)}
        <div class="col-span-2 rounded-lg border border-line bg-canvas/60 p-4">
          <dt class="field-label">Total energy consumption</dt>
          <dd id="zd-load" class="text-2xl font-semibold tabular-nums text-ink"><span class="skeleton inline-block h-7 w-32"></span></dd>
          <dd id="zd-share" class="mt-1 text-xs text-ink-mute"></dd>
        </div></dl>`,
      footer: [
        { label: 'Shut down zone', kind: 'danger', onClick: async () => { modal.close(); await confirmShutdown(z); return false; } },
        { label: 'Close', kind: 'primary' },
      ],
    });
    if (off) d.querySelector('#mg-foot button')?.setAttribute('disabled', '');
    try {
      const r = await api.get(`/infra/total-consumption?zId=${encodeURIComponent(z.id)}`);
      const v = parseFloat(r.text);
      z.load = v;
      $('#zd-load').textContent = fmt.kwh(v);
      $('#zd-share').textContent = state.cityLoad > 0 && z.parent ? `${fmt.num((v / state.cityLoad) * 100, 1)}% of city load · ${r.ms} ms` : `${r.ms} ms`;
      zoneTable.render();
    } catch (e) {
      $('#zd-load').innerHTML = `<span class="text-base text-rose-300">${esc(e.message)}</span>`;
    }
  }

  async function confirmShutdown(z) {
    const ok = await modal.confirm({
      title: `Shut down ${z.name}?`,
      message: 'Power is cut to this zone and to every zone and building inside it. The backend offers no restore operation, so this stays in effect until the application restarts.',
      detail: `GET /infra/shutdown?zId=${z.id}`,
      confirmLabel: 'Cut power',
      danger: true,
    });
    if (!ok) return;
    try {
      const r = await api.get(`/infra/shutdown?zId=${encodeURIComponent(z.id)}`);
      toast(`Power cut for ${z.name}`, 'ok');
      await load(r.text);
    } catch (e) {
      toast(`Shutdown failed: ${e.message}`, 'err');
    }
  }

  /* ---------------------------------------------------------- data load */
  async function loadLoads() {
    const results = await Promise.allSettled(state.zones.map((z) => api.get(`/infra/total-consumption?zId=${encodeURIComponent(z.id)}`)));
    results.forEach((res, i) => { state.zones[i].load = res.status === 'fulfilled' ? parseFloat(res.value.text) : null; });
    const root = state.roots[0];
    state.cityLoad = root?.load ?? state.buildings.reduce((s, b) => s + b.kwh, 0);
  }

  /** Refresh everything. Pass the tree HTML when an endpoint already returned it. */
  async function load(treeHtml) {
    try {
      const [tree, logs] = await Promise.all([
        treeHtml != null ? Promise.resolve({ text: treeHtml }) : api.get('/infra/display'),
        api.get('/infra/logs'),
      ]);
      Object.assign(state, parseTree(tree.text));
      state.logs = parseLogs(Array.isArray(logs.json) ? logs.json : []);
      state.offline = new Set(state.logs.filter((l) => /zone/i.test(l.kind)).map((l) => l.id));
      renderTree(); renderLogs(); renderKpis();
      zoneTable.setRows(state.zones); bldTable.setRows(state.buildings);
      await loadLoads();
      renderKpis(); zoneTable.render();
    } catch (e) {
      $('#tree').innerHTML = `<div class="py-10 text-center text-sm text-rose-300">${esc(e.message)} <button class="btn-ghost btn-sm ml-2" id="tree-retry">Retry</button></div>`;
      $('#tree-retry')?.addEventListener('click', () => load());
      zoneTable.setError(e.message, () => load());
      bldTable.setError(e.message, () => load());
    }
  }

  /* ------------------------------------------------------ add node form */
  const form = $('#form-add-node');
  const typeSel = $('#an-type');
  const syncType = () => { $('#an-cons-wrap').hidden = typeSel.value !== 'BUILDING'; };
  typeSel.addEventListener('change', syncType);
  syncType();

  $('[data-modal-open="modal-add-node"]').addEventListener('click', () => {
    $('#an-zone').innerHTML = state.zones.map((z) => `<option value="${esc(z.id)}">${'— '.repeat(z.depth)}${esc(z.name)} (${esc(z.id)})</option>`).join('');
    $('#an-error').classList.add('hidden');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = formData(form);
    const err = $('#an-error');
    const fail = (m) => { err.textContent = m; err.classList.remove('hidden'); };
    err.classList.add('hidden');
    if (!f.zoneId) return fail('Choose a parent zone.');
    if (!f.zoneName) return fail('Enter a name.');
    const consumption = f.nodeType === 'BUILDING' ? parseFloat(f.consumption) : 0;
    if (Number.isNaN(consumption) || consumption < 0) return fail('Consumption must be zero or greater.');
    busy($('#an-submit'), true, 'Adding…');
    try {
      const r = await api.post('/infra/add', { zoneId: f.zoneId, zoneName: f.zoneName, consumption, nodeType: f.nodeType });
      closeDialog('modal-add-node');
      form.reset(); syncType();
      toast(`${f.zoneName} added`, 'ok');
      await load(r.text);
    } catch (ex) {
      fail(ex.message);
    } finally {
      busy($('#an-submit'), false);
    }
  });

  SC.onRefresh(async () => { await load(); toast('Infrastructure refreshed', 'info', 1500); });
  zoneTable.setLoading(); bldTable.setLoading();
  load();
})();
