<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="/WEB-INF/views/layout/header.jspf" %>

<div data-page-actions hidden>
    <button type="button" class="btn-primary" id="btn-open-add"><svg class="h-4 w-4"><use href="#i-plus"/></svg>Add street light</button>
</div>

<!-- KPIs -->
<section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Street light summary">
    <div class="kpi"><p class="kpi-label">Poles</p><p class="kpi-value" id="kpi-poles"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot" id="kpi-poles-foot">&nbsp;</p></div>
    <div class="kpi"><p class="kpi-label">Active load</p><p class="kpi-value" id="kpi-load"><span class="skeleton inline-block h-8 w-20 align-middle"></span></p><p class="kpi-foot">ON at full, dimmed at set level</p></div>
    <div class="kpi"><p class="kpi-label">Offline</p><p class="kpi-value text-rose-300" id="kpi-off"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot">need attention</p></div>
    <div class="kpi"><p class="kpi-label">Shared fixture models</p><p class="kpi-value" id="kpi-models"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot" id="kpi-models-foot">&nbsp;</p></div>
</section>

<div class="grid items-start gap-6 lg:grid-cols-2">
    <section class="card" aria-labelledby="fleet-title">
        <div class="card-head"><div><h2 class="card-title" id="fleet-title">Fleet status</h2><p class="card-sub">Operational state across all poles</p></div></div>
        <div class="card-body">
            <div id="fleet-bar" class="flex h-3 w-full overflow-hidden rounded-full bg-raised" role="img" aria-label="Status distribution"></div>
            <ul id="fleet-legend" class="mt-4 grid grid-cols-3 gap-3 text-sm"></ul>
        </div>
    </section>
    <section class="card" aria-labelledby="models-title">
        <div class="card-head"><div><h2 class="card-title" id="models-title">Fixture models</h2><p class="card-sub">Poles reference one shared definition per model</p></div></div>
        <div id="models-table"></div>
    </section>
</div>

<!-- Table -->
<section class="card" aria-labelledby="lights-title">
    <div class="card-head">
        <div>
            <h2 class="card-title" id="lights-title">Street lights</h2>
            <p class="card-sub"><span class="font-mono">GET /lights/all</span> · select a row for details</p>
        </div>
        <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div id="status-filter" class="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs" role="group" aria-label="Filter by status">
                <button type="button" data-f="all">All</button>
                <button type="button" data-f="on">On</button>
                <button type="button" data-f="dim">Dimmed</button>
                <button type="button" data-f="off">Off</button>
            </div>
            <div class="relative grow sm:grow-0">
                <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
                <input id="light-search" type="search" class="field pl-9 sm:w-56" placeholder="Search poles, streets…" aria-label="Search street lights">
            </div>
        </div>
    </div>
    <div id="light-table"></div>
</section>

<!-- Add pole popup -->
<dialog id="modal-add-light" class="m-auto w-full max-w-lg p-4" aria-labelledby="al-title">
    <form id="form-add-light" class="modal-panel card shadow-2xl" novalidate>
        <div class="card-head">
            <div><h2 id="al-title" class="card-title">Add street light</h2><p class="card-sub"><span class="font-mono">POST /lights/add</span></p></div>
            <button type="button" class="icon-btn -mr-2" data-modal-close aria-label="Close"><svg class="h-5 w-5"><use href="#i-x"/></svg></button>
        </div>
        <div class="card-body space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="field-label" for="al-pole">Pole ID</label><input id="al-pole" name="poleId" type="text" class="field font-mono" placeholder="POL-COL-MAIN-007" required autocomplete="off"></div>
                <div><label class="field-label" for="al-street">Street</label><input id="al-street" name="street" type="text" class="field" placeholder="e.g. Galle Road" required autocomplete="off"></div>
            </div>
            <div>
                <label class="field-label" for="al-status">Operational status</label>
                <select id="al-status" name="operationalStatus" class="field">
                    <option value="ON">ON</option>
                    <option value="OFF">OFF</option>
                    <option value="DIMMED (50%)">DIMMED (50%)</option>
                </select>
            </div>
            <div>
                <label class="field-label" for="al-model">Fixture model</label>
                <input id="al-model" name="model" type="text" class="field" list="al-models" placeholder="e.g. Model-A" required autocomplete="off">
                <datalist id="al-models"></datalist>
                <p class="field-hint" id="al-model-hint">Choose an existing model to reuse its shared definition, or enter a new one.</p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="field-label" for="al-watt">Wattage (W)</label><input id="al-watt" name="wattage" type="number" min="1" step="1" class="field read-only:opacity-60" placeholder="120" required></div>
                <div><label class="field-label" for="al-bulb">Bulb type</label>
                    <input id="al-bulb" name="bulbType" type="text" class="field read-only:opacity-60" list="al-bulbs" placeholder="LED" required autocomplete="off">
                    <datalist id="al-bulbs"><option value="LED"><option value="Halogen"><option value="Fluorescent"></datalist>
                </div>
            </div>
            <p id="al-error" class="hidden text-sm text-rose-300" role="alert"></p>
        </div>
        <div class="flex justify-end gap-2 border-t border-line px-4 py-3 sm:px-5">
            <button type="button" class="btn-ghost" data-modal-close>Cancel</button>
            <button type="submit" class="btn-primary" id="al-submit">Add street light</button>
        </div>
    </form>
</dialog>

<%@ include file="/WEB-INF/views/layout/footer.jspf" %>
