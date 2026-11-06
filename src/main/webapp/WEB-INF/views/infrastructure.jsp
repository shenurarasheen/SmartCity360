<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="/WEB-INF/views/layout/header.jspf" %>

<div data-page-actions hidden>
    <button type="button" class="btn-primary" data-modal-open="modal-add-node">
        <svg class="h-4 w-4"><use href="#i-plus"/></svg>Add zone / building
    </button>
</div>

<!-- KPIs -->
<section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Infrastructure summary">
    <div class="kpi"><p class="kpi-label">City energy load</p><p class="kpi-value" id="kpi-load"><span class="skeleton inline-block h-8 w-28 align-middle"></span></p><p class="kpi-foot">CITY-COL-00 · all zones</p></div>
    <div class="kpi"><p class="kpi-label">Zones</p><p class="kpi-value" id="kpi-zones"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot" id="kpi-zones-foot">&nbsp;</p></div>
    <div class="kpi"><p class="kpi-label">Buildings</p><p class="kpi-value" id="kpi-buildings"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot" id="kpi-buildings-foot">&nbsp;</p></div>
    <div class="kpi"><p class="kpi-label">Zones offline</p><p class="kpi-value" id="kpi-offline"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot">from the power log</p></div>
</section>

<div class="grid items-start gap-6 xl:grid-cols-5">
    <!-- Hierarchy -->
    <section class="card xl:col-span-3" aria-labelledby="tree-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="tree-title">Zone hierarchy</h2>
                <p class="card-sub">City › district › street › building, from <span class="font-mono">GET /infra/display</span></p>
            </div>
            <div class="flex gap-2">
                <button type="button" id="btn-expand" class="btn-ghost btn-sm">Expand all</button>
                <button type="button" id="btn-collapse" class="btn-ghost btn-sm">Collapse all</button>
            </div>
        </div>
        <div id="tree" class="card-body max-h-[34rem] overflow-y-auto"></div>
    </section>

    <!-- Power log -->
    <section class="card xl:col-span-2" aria-labelledby="plog-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="plog-title">Power event log</h2>
                <p class="card-sub"><span class="font-mono">GET /infra/logs</span> · <span id="plog-count">0</span> events</p>
            </div>
        </div>
        <ol id="plog" class="max-h-[34rem] divide-y divide-line/60 overflow-y-auto"></ol>
    </section>
</div>

<!-- Zones -->
<section class="card" aria-labelledby="zones-title">
    <div class="card-head">
        <div>
            <h2 class="card-title" id="zones-title">Zones</h2>
            <p class="card-sub">Live load per zone from <span class="font-mono">GET /infra/total-consumption?zId=</span></p>
        </div>
        <div class="relative w-full sm:w-64">
            <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
            <input id="zone-search" type="search" class="field pl-9" placeholder="Search zones…" aria-label="Search zones">
        </div>
    </div>
    <div id="zone-table"></div>
</section>

<!-- Buildings -->
<section class="card" aria-labelledby="bld-title">
    <div class="card-head">
        <div>
            <h2 class="card-title" id="bld-title">Buildings</h2>
            <p class="card-sub">Metered consumers attached to street zones</p>
        </div>
        <div class="relative w-full sm:w-64">
            <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
            <input id="bld-search" type="search" class="field pl-9" placeholder="Search buildings…" aria-label="Search buildings">
        </div>
    </div>
    <div id="bld-table"></div>
</section>

<!-- Add node popup -->
<dialog id="modal-add-node" class="m-auto w-full max-w-lg p-4" aria-labelledby="an-title">
    <form id="form-add-node" class="modal-panel card shadow-2xl" novalidate>
        <div class="card-head">
            <div>
                <h2 id="an-title" class="card-title">Add zone or building</h2>
                <p class="card-sub"><span class="font-mono">POST /infra/add</span></p>
            </div>
            <button type="button" class="icon-btn -mr-2" data-modal-close aria-label="Close"><svg class="h-5 w-5"><use href="#i-x"/></svg></button>
        </div>
        <div class="card-body space-y-4">
            <div>
                <label class="field-label" for="an-zone">Parent zone</label>
                <select id="an-zone" name="zoneId" class="field" required></select>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="field-label" for="an-type">Node type</label>
                    <select id="an-type" name="nodeType" class="field">
                        <option value="BUILDING">Building</option>
                        <option value="STREET">Street zone</option>
                        <option value="DISTRICT">District</option>
                        <option value="CITY">City</option>
                    </select>
                </div>
                <div id="an-cons-wrap">
                    <label class="field-label" for="an-cons">Consumption (kWh)</label>
                    <input id="an-cons" name="consumption" type="number" min="0" step="0.1" value="0" class="field">
                </div>
            </div>
            <div>
                <label class="field-label" for="an-name">Name</label>
                <input id="an-name" name="zoneName" type="text" class="field" placeholder="e.g. Harbour Tower G" maxlength="80" required>
                <p id="an-error" class="mt-2 hidden text-sm text-rose-300" role="alert"></p>
            </div>
        </div>
        <div class="flex justify-end gap-2 border-t border-line px-4 py-3 sm:px-5">
            <button type="button" class="btn-ghost" data-modal-close>Cancel</button>
            <button type="submit" class="btn-primary" id="an-submit">Add to hierarchy</button>
        </div>
    </form>
</dialog>

<%@ include file="/WEB-INF/views/layout/footer.jspf" %>
