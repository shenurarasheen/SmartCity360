/*!
 * SmartCity360 console – shared client runtime.
 * API client, toasts, dialogs, data tables, navigation and backend health.
 * Every page script talks to the servlet endpoints through SC.api.
 */
(() => {
  'use strict';

  const BASE = document.body.dataset.base || '';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
  const icon = (name, cls = 'h-4 w-4') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /* ------------------------------------------------------------------ API */
  const api = {
    base: BASE,
    async request(method, path, body) {
      const started = performance.now();
      const opts = { method, headers: {}, credentials: 'same-origin' };
      if (body !== undefined) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
      }
      let res;
      try {
        res = await fetch(BASE + path, opts);
      } catch (e) {
        const err = new Error('Cannot reach the server. Check that the application is running.');
        err.network = true;
        throw err;
      }
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch (_) { /* plain text / html body */ }
      const out = {
        ok: res.ok, status: res.status, text, json,
        ms: Math.round(performance.now() - started),
        method, path, at: new Date(),
      };
      if (!res.ok) {
        const err = new Error(api.explain(out));
        err.response = out;
        throw err;
      }
      return out;
    },
    get(path) { return api.request('GET', path); },
    post(path, body) { return api.request('POST', path, body ?? {}); },
    /** Human readable message for a failed response (hides servlet-container HTML error pages). */
    explain(r) {
      const t = (r.text || '').trim();
      if (t && !t.startsWith('<') && t.length < 240) return t;
      if (r.status === 404) return 'Endpoint not found (HTTP 404).';
      if (r.status >= 500) return `The server could not process the request (HTTP ${r.status}).`;
      return `Request failed (HTTP ${r.status}).`;
    },
  };

  /* ---------------------------------------------------------------- Format */
  const fmt = {
    num: (n, d = 1) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d }),
    kwh: (n) => `${fmt.num(n, 1)} kWh`,
    time: (d = new Date()) => d.toLocaleTimeString([], { hour12: false }),
    dateTime: (d = new Date()) => d.toLocaleString([], { hour12: false, dateStyle: 'medium', timeStyle: 'medium' }),
  };

  /* ----------------------------------------------------------------- Toast */
  const TOAST = {
    ok: ['border-emerald-500/40', 'text-emerald-300', 'check'],
    err: ['border-rose-500/40', 'text-rose-300', 'alert'],
    info: ['border-sky-500/40', 'text-sky-300', 'info'],
  };
  function toast(message, type = 'ok', ms = 4500) {
    const host = $('#toasts');
    if (!host) return;
    const [border, color, ic] = TOAST[type] || TOAST.info;
    const el = document.createElement('div');
    el.className = `pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-lg border ${border} bg-raised px-4 py-3 text-sm text-ink shadow-xl`;
    el.setAttribute('role', type === 'err' ? 'alert' : 'status');
    el.innerHTML = `<span class="mt-0.5 shrink-0 ${color}">${icon(ic, 'h-4 w-4')}</span><span class="min-w-0 break-words">${esc(message)}</span>`;
    el.addEventListener('click', () => el.remove());
    host.appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  /* ---------------------------------------------------------------- Dialog */
  const WIDTH = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };
  const WIDTH_ALL = Object.values(WIDTH);

  function openDialog(idOrEl) {
    const d = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
    if (d && !d.open) d.showModal();
    return d;
  }
  function closeDialog(idOrEl) {
    const d = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
    if (d && d.open) d.close();
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-modal-open]');
    if (opener) { openDialog(opener.dataset.modalOpen); return; }
    const closer = e.target.closest('[data-modal-close]');
    if (closer) { closeDialog(closer.closest('dialog')); return; }
    // click on the backdrop area (the <dialog> element itself) closes it
    if (e.target instanceof HTMLDialogElement && e.target.open) e.target.close();
  });

  /**
   * Generic popup: SC.modal.open({ title, sub, body, footer, size })
   * footer: [{ label, kind: 'primary'|'ghost'|'danger', onClick, keepOpen }]
   */
  const modal = {
    open({ title = '', sub = '', body = '', footer = [], size = 'md' } = {}) {
      const d = $('#modal-generic');
      WIDTH_ALL.forEach((c) => d.classList.remove(c));
      d.classList.add(WIDTH[size] || WIDTH.md);
      $('#mg-title', d).textContent = title;
      $('#mg-sub', d).textContent = sub;
      $('#mg-sub', d).hidden = !sub;
      const bodyEl = $('#mg-body', d);
      if (body instanceof Node) { bodyEl.replaceChildren(body); } else { bodyEl.innerHTML = body; }
      const foot = $('#mg-foot', d);
      foot.replaceChildren();
      foot.hidden = footer.length === 0;
      footer.forEach((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = f.kind === 'primary' ? 'btn-primary' : f.kind === 'danger' ? 'btn-danger' : 'btn-ghost';
        b.textContent = f.label;
        b.addEventListener('click', async () => {
          if (f.onClick) {
            b.disabled = true;
            let r;
            try { r = await f.onClick(b); } finally { b.disabled = false; }
            if (r === false || f.keepOpen) return;
          }
          d.close();
        });
        foot.appendChild(b);
      });
      openDialog(d);
      return d;
    },
    close() { closeDialog('modal-generic'); },
    /** Promise<boolean> confirmation popup. */
    confirm({ title, message, confirmLabel = 'Confirm', danger = false, detail = '' }) {
      return new Promise((resolve) => {
        let answer = false;
        const d = modal.open({
          title,
          size: 'sm',
          body: `<p class="text-sm leading-relaxed text-ink-soft">${esc(message)}</p>${detail ? `<p class="mt-3 rounded-lg border border-line bg-canvas p-3 font-mono text-xs text-ink-soft">${esc(detail)}</p>` : ''}`,
          footer: [
            { label: 'Cancel', kind: 'ghost' },
            { label: confirmLabel, kind: danger ? 'danger' : 'primary', onClick: () => { answer = true; } },
          ],
        });
        d.addEventListener('close', () => resolve(answer), { once: true });
      });
    },
  };

  /* ------------------------------------------------------------- Utilities */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast('Copied to clipboard', 'ok', 1800);
  }
  const formData = (form) => {
    const out = {};
    new FormData(form).forEach((v, k) => { out[k] = typeof v === 'string' ? v.trim() : v; });
    return out;
  };
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span>${esc(label || 'Working…')}</span>`;
    } else {
      btn.disabled = false;
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  }
  let refreshHandler = null;
  const onRefresh = (fn) => { refreshHandler = fn; };
  $('#btn-page-refresh')?.addEventListener('click', async (e) => {
    if (!refreshHandler) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    try { await refreshHandler(); } finally { btn.disabled = false; }
  });

  /* ------------------------------------------------------------- DataTable */
  const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' };

  /**
   * Searchable, sortable, paginated table.
   * columns: [{ key, label, sortable, sortValue(row), render(row) -> html, hide: 'sm'|'md'|'lg'|'xl', th, td }]
   * Buttons inside a rendered cell with data-action="x" call onAction('x', row, button).
   */
  class DataTable {
    constructor(opts) {
      this.el = typeof opts.el === 'string' ? $(opts.el) : opts.el;
      this.columns = opts.columns;
      this.rows = opts.rows || [];
      this.pageSize = opts.pageSize || 8;
      this.empty = opts.empty || 'No records to display.';
      this.onRowClick = opts.onRowClick;
      this.onAction = opts.onAction;
      this.searchText = opts.searchText || ((r) => Object.values(r).join(' '));
      this.sort = opts.defaultSort || null;
      this.page = 1;
      this.query = '';
      this.filter = null;
      this.state = 'ready';
      this.message = '';
      this.visible = [];
      if (opts.search) {
        const input = typeof opts.search === 'string' ? $(opts.search) : opts.search;
        input?.addEventListener('input', () => { this.query = input.value.trim().toLowerCase(); this.page = 1; this.render(); });
      }
      this.el.addEventListener('click', (e) => this.handleClick(e));
      this.render();
    }
    setRows(rows) { this.rows = rows; this.state = 'ready'; this.page = Math.min(this.page, this.pageCount()) || 1; this.render(); }
    setFilter(fn) { this.filter = fn; this.page = 1; this.render(); }
    setLoading() { this.state = 'loading'; this.render(); }
    setError(message, onRetry) { this.state = 'error'; this.message = message; this.retry = onRetry; this.render(); }
    filtered() {
      let rows = this.rows;
      if (this.filter) rows = rows.filter(this.filter);
      if (this.query) rows = rows.filter((r) => this.searchText(r).toLowerCase().includes(this.query));
      if (this.sort) {
        const col = this.columns.find((c) => c.key === this.sort.key);
        const val = (r) => (col?.sortValue ? col.sortValue(r) : r[this.sort.key]);
        const dir = this.sort.dir === 'desc' ? -1 : 1;
        rows = [...rows].sort((a, b) => {
          const x = val(a), y = val(b);
          if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
          return String(x ?? '').localeCompare(String(y ?? ''), undefined, { numeric: true, sensitivity: 'base' }) * dir;
        });
      }
      return rows;
    }
    pageCount() { return Math.max(1, Math.ceil(this.filtered().length / this.pageSize)); }
    handleClick(e) {
      // closest() also walks up past the table (e.g. <body data-page>), so only accept hits inside it
      const near = (sel) => { const n = e.target.closest(sel); return n && this.el.contains(n) ? n : null; };
      const th = near('[data-sort]');
      if (th) {
        const key = th.dataset.sort;
        this.sort = this.sort?.key === key ? { key, dir: this.sort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' };
        this.render();
        return;
      }
      const pg = near('[data-goto]');
      if (pg) { this.page = Number(pg.dataset.goto); this.render(); return; }
      if (near('[data-retry]')) { this.retry?.(); return; }
      const tr = near('tbody tr[data-i]');
      if (!tr) return;
      const row = this.visible[Number(tr.dataset.i)];
      const act = near('[data-action]');
      if (act && this.onAction) { this.onAction(act.dataset.action, row, act); return; }
      if (near('a, button, input, select, label')) return;
      this.onRowClick?.(row);
    }
    stateBox(html) {
      return `<div class="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center text-sm text-ink-mute">${html}</div>`;
    }
    render() {
      const heads = this.columns.map((c) => {
        const cls = `${c.hide ? HIDE[c.hide] : ''} ${c.th || ''}`;
        if (!c.sortable) return `<th scope="col" class="${cls}">${esc(c.label)}</th>`;
        const active = this.sort?.key === c.key;
        const aria = active ? (this.sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
        return `<th scope="col" class="${cls}" aria-sort="${aria}"><button type="button" class="th-sort ${active ? 'text-brand-300' : ''}" data-sort="${esc(c.key)}">${esc(c.label)}${icon('sort', 'h-3 w-3 opacity-70')}</button></th>`;
      }).join('');

      let body = '';
      let pager = '';
      if (this.state === 'loading') {
        body = Array.from({ length: Math.min(this.pageSize, 5) }, () =>
          `<tr>${this.columns.map((c) => `<td class="${c.hide ? HIDE[c.hide] : ''}"><div class="skeleton h-4 w-full max-w-[9rem]"></div></td>`).join('')}</tr>`).join('');
      } else if (this.state === 'error') {
        body = `<tr><td colspan="${this.columns.length}">${this.stateBox(`<span class="text-rose-300">${icon('alert', 'h-6 w-6')}</span><p class="text-ink-soft">${esc(this.message)}</p>${this.retry ? '<button class="btn-ghost btn-sm mt-1" data-retry>Try again</button>' : ''}`)}</td></tr>`;
      } else {
        const all = this.filtered();
        const pages = Math.max(1, Math.ceil(all.length / this.pageSize));
        this.page = Math.min(this.page, pages);
        const start = (this.page - 1) * this.pageSize;
        this.visible = all.slice(start, start + this.pageSize);
        if (!all.length) {
          body = `<tr><td colspan="${this.columns.length}">${this.stateBox(`<span class="text-ink-mute">${icon('search', 'h-6 w-6')}</span><p>${esc(this.query || this.filter ? 'No records match the current filters.' : this.empty)}</p>`)}</td></tr>`;
        } else {
          body = this.visible.map((r, i) =>
            `<tr data-i="${i}" class="${this.onRowClick ? 'row-click' : ''}">${this.columns.map((c) =>
              `<td class="${c.hide ? HIDE[c.hide] : ''} ${c.td || ''}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join('')}</tr>`).join('');
        }
        if (all.length > this.pageSize) {
          const to = Math.min(start + this.pageSize, all.length);
          pager = `<div class="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-ink-mute">
            <span>Showing <span class="text-ink-soft">${start + 1}–${to}</span> of <span class="text-ink-soft">${all.length}</span></span>
            <span class="flex items-center gap-1.5">
              <button class="btn-ghost btn-sm" data-goto="${this.page - 1}" ${this.page <= 1 ? 'disabled' : ''}>Previous</button>
              <span class="px-1 tabular-nums">${this.page} / ${pages}</span>
              <button class="btn-ghost btn-sm" data-goto="${this.page + 1}" ${this.page >= pages ? 'disabled' : ''}>Next</button>
            </span></div>`;
        }
      }
      this.el.innerHTML = `<div class="overflow-x-auto"><table class="tbl"><thead><tr>${heads}</tr></thead><tbody>${body}</tbody></table></div>${pager}`;
    }
  }

  // Pages declare their header buttons in [data-page-actions]; move them next to the page subtitle.
  (() => {
    const src = $('[data-page-actions]'), dst = $('#page-actions');
    if (src && dst) { dst.append(...src.childNodes); }
    src?.remove();
  })();

  /* ----------------------------------------------------- Navigation drawer */
  const sidebar = $('#sidebar');
  const overlay = $('#nav-overlay');
  const setNav = (open) => {
    sidebar.classList.toggle('-translate-x-full', !open);
    overlay.classList.toggle('hidden', !open);
    document.body.classList.toggle('overflow-hidden', open);
  };
  $('#nav-open')?.addEventListener('click', () => setNav(true));
  $$('[data-nav-close]').forEach((b) => b.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) setNav(false); });

  /* ----------------------------------------------------- Clock and health */
  const clock = $('#clock');
  if (clock) {
    const tick = () => { clock.textContent = fmt.time(); };
    tick(); setInterval(tick, 1000);
  }

  const pill = $('#health-pill');
  async function checkHealth() {
    if (!pill) return;
    const label = $('[data-health-text]', pill);
    try {
      const r = await api.get('/telemeter/'); // side-effect free welcome endpoint
      pill.className = 'badge-ok';
      label.textContent = `Online · ${r.ms} ms`;
    } catch (e) {
      pill.className = 'badge-danger';
      label.textContent = 'Unreachable';
    }
  }
  checkHealth();
  setInterval(checkHealth, 30000);

  window.SC = { $, $$, esc, icon, api, fmt, toast, modal, openDialog, closeDialog, copyText, formData, busy, onRefresh, DataTable };
})();
