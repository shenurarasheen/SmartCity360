<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="/WEB-INF/views/layout/header.jspf" %>

<!-- KPIs -->
<section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Session summary">
    <div class="kpi"><p class="kpi-label">Operations run</p><p class="kpi-value" id="kpi-ops">0</p><p class="kpi-foot">this browser session</p></div>
    <div class="kpi"><p class="kpi-label">Last operation</p><p class="kpi-value truncate text-xl sm:text-2xl" id="kpi-last">—</p><p class="kpi-foot" id="kpi-last-at">no calls yet</p></div>
    <div class="kpi"><p class="kpi-label">Last latency</p><p class="kpi-value" id="kpi-latency">—</p><p class="kpi-foot">round-trip to servlet</p></div>
    <div class="kpi"><p class="kpi-label">Success rate</p><p class="kpi-value" id="kpi-rate">—</p><p class="kpi-foot" id="kpi-rate-foot">no calls yet</p></div>
</section>

<div class="grid items-start gap-6 xl:grid-cols-5">
    <!-- Operations -->
    <section class="card xl:col-span-3" aria-labelledby="ops-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="ops-title">Stream operations</h2>
                <p class="card-sub">Each action calls a <span class="font-mono">/telemeter</span> endpoint and wraps the shared data stream.</p>
            </div>
            <button type="button" id="btn-pipeline" class="btn-primary btn-sm">
                <svg class="h-4 w-4"><use href="#i-play"/></svg>Run secure pipeline
            </button>
        </div>
        <div class="card-body">
            <div id="ops-grid" class="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3"></div>

            <div class="mt-5 flex gap-3 rounded-lg border border-sky-500/25 bg-sky-500/5 p-3 text-xs leading-relaxed text-ink-soft">
                <span class="mt-0.5 shrink-0 text-sky-300"><svg class="h-4 w-4"><use href="#i-info"/></svg></span>
                <p>The stream is held by the server and <strong class="text-ink">layers stack across calls</strong> (running Encrypt twice returns <span class="font-mono">ENC(ENC(…))</span>) until the application is restarted. “Run secure pipeline” executes Compress → Encrypt → Authenticate in order.</p>
            </div>
        </div>
    </section>

    <!-- Payload -->
    <section class="card xl:col-span-2" aria-labelledby="payload-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="payload-title">Latest payload</h2>
                <p class="card-sub" id="payload-meta">Run an operation to see the stream output.</p>
            </div>
            <button type="button" id="btn-copy-payload" class="btn-ghost btn-sm" disabled>
                <svg class="h-4 w-4"><use href="#i-copy"/></svg>Copy
            </button>
        </div>
        <div class="card-body space-y-5">
            <div id="payload-box" class="code min-h-[5.5rem] text-ink-mute">No payload yet.</div>
            <div>
                <p class="field-label">Detected layers</p>
                <div id="layers" class="flex flex-wrap gap-2"></div>
            </div>
        </div>
    </section>
</div>

<!-- Transmission log -->
<section class="card" aria-labelledby="log-title">
    <div class="card-head">
        <div>
            <h2 class="card-title" id="log-title">Transmission log</h2>
            <p class="card-sub">Select a row to inspect the full request and payload.</p>
        </div>
        <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div class="relative grow sm:grow-0">
                <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
                <input id="log-search" type="search" class="field pl-9 sm:w-56" placeholder="Search log…" aria-label="Search transmission log">
            </div>
            <button type="button" id="btn-clear-log" class="btn-ghost">Clear</button>
        </div>
    </div>
    <div id="log-table"></div>
</section>

<%@ include file="/WEB-INF/views/layout/footer.jspf" %>
