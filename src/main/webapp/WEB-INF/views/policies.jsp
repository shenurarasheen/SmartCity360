<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="/WEB-INF/views/layout/header.jspf" %>

<div data-page-actions hidden>
    <button type="button" class="btn-primary" id="btn-open-rule"><svg class="h-4 w-4"><use href="#i-plus"/></svg>New rule</button>
</div>

<!-- KPIs -->
<section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Policy summary">
    <div class="kpi"><p class="kpi-label">Active rules</p><p class="kpi-value" id="kpi-rules"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot">in the catalogue</p></div>
    <div class="kpi"><p class="kpi-label">Zones covered</p><p class="kpi-value" id="kpi-zones"><span class="skeleton inline-block h-8 w-10 align-middle"></span></p><p class="kpi-foot" id="kpi-zones-foot">&nbsp;</p></div>
    <div class="kpi"><p class="kpi-label">Evaluations</p><p class="kpi-value" id="kpi-evals">0</p><p class="kpi-foot">this browser session</p></div>
    <div class="kpi"><p class="kpi-label">Last result</p><p class="kpi-value" id="kpi-last">—</p><p class="kpi-foot" id="kpi-last-foot">no evaluation yet</p></div>
</section>

<div class="grid items-start gap-6 xl:grid-cols-5">
    <!-- Rules -->
    <section class="card xl:col-span-3" aria-labelledby="rules-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="rules-title">Rule catalogue</h2>
                <p class="card-sub"><span class="font-mono">GET /policy</span> · select a rule for details</p>
            </div>
            <div class="relative w-full sm:w-56">
                <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
                <input id="rule-search" type="search" class="field pl-9" placeholder="Search rules…" aria-label="Search rules">
            </div>
        </div>
        <div id="rule-table"></div>
    </section>

    <!-- Simulator -->
    <section class="card xl:col-span-2" aria-labelledby="sim-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="sim-title">Violation check</h2>
                <p class="card-sub"><span class="font-mono">POST /policy/log</span></p>
            </div>
        </div>
        <form id="form-eval" class="card-body space-y-4" novalidate>
            <div>
                <p class="field-label">Scenario presets</p>
                <div id="presets" class="flex flex-wrap gap-2"></div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="col-span-2 sm:col-span-1">
                    <label class="field-label" for="e-zone">Zone</label>
                    <input id="e-zone" name="zone" class="field" list="e-zones" placeholder="e.g. School" required autocomplete="off">
                    <datalist id="e-zones"></datalist>
                </div>
                <div class="col-span-2 sm:col-span-1">
                    <label class="field-label" for="e-hour">Hour of day (0–23)</label>
                    <input id="e-hour" name="currentHour" type="number" min="0" max="23" step="1" class="field" value="12" required>
                </div>
                <div><label class="field-label" for="e-noise">Noise (dB)</label><input id="e-noise" name="noiceLevel" type="number" min="0" step="1" class="field" value="0" required></div>
                <div><label class="field-label" for="e-speed">Speed (km/h)</label><input id="e-speed" name="speed" type="number" min="0" step="1" class="field" value="0" required></div>
                <div><label class="field-label" for="e-aqi">Air quality (AQI)</label><input id="e-aqi" name="aqi" type="number" min="0" step="1" class="field" value="0" required></div>
                <div><label class="field-label" for="e-bin">Bin level (%)</label><input id="e-bin" name="binLevel" type="number" min="0" step="1" class="field" value="0" required></div>
                <div class="col-span-2 sm:col-span-1"><label class="field-label" for="e-ph">Water pH</label><input id="e-ph" name="phLevel" type="number" min="0" step="0.1" class="field" value="7" required></div>
            </div>
            <p id="e-error" class="hidden text-sm text-rose-300" role="alert"></p>
            <div class="flex justify-end">
                <button type="submit" class="btn-primary" id="e-submit"><svg class="h-4 w-4"><use href="#i-play"/></svg>Evaluate policies</button>
            </div>
            <div id="e-result" class="hidden"></div>
        </form>
    </section>
</div>

<!-- History -->
<section class="card" aria-labelledby="hist-title">
    <div class="card-head">
        <div><h2 class="card-title" id="hist-title">Evaluation history</h2><p class="card-sub">Checks run in this browser session</p></div>
        <button type="button" class="btn-ghost btn-sm" id="btn-clear-hist">Clear</button>
    </div>
    <div id="hist-table"></div>
</section>

<!-- New rule popup -->
<dialog id="modal-rule" class="m-auto w-full max-w-lg p-4" aria-labelledby="nr-title">
    <form id="form-rule" class="modal-panel card shadow-2xl" novalidate>
        <div class="card-head">
            <div><h2 id="nr-title" class="card-title">New policy rule</h2><p class="card-sub"><span class="font-mono">POST /policy/add</span></p></div>
            <button type="button" class="icon-btn -mr-2" data-modal-close aria-label="Close"><svg class="h-5 w-5"><use href="#i-x"/></svg></button>
        </div>
        <div class="card-body space-y-4">
            <div class="grid gap-4 sm:grid-cols-3">
                <div><label class="field-label" for="r-id">Rule ID</label><input id="r-id" name="ruleId" class="field font-mono" placeholder="RULE-007" required autocomplete="off"></div>
                <div class="sm:col-span-2"><label class="field-label" for="r-name">Rule name</label><input id="r-name" name="ruleName" class="field" placeholder="e.g. Park Night Noise Limit" required autocomplete="off"></div>
            </div>
            <div>
                <label class="field-label" for="r-dsl">DSL expression</label>
                <input id="r-dsl" name="dslExpression" class="field font-mono" placeholder="ZONE:Park AND NOISE:45" required autocomplete="off" spellcheck="false">
                <div id="r-preview" class="mt-2 flex min-h-[1.75rem] flex-wrap items-center gap-1.5"></div>
                <p class="field-hint">Two conditions joined by <span class="kbd">AND</span>. Keys: <span class="kbd">ZONE</span> <span class="kbd">NOISE</span> <span class="kbd">SPEED</span> <span class="kbd">AQI</span> <span class="kbd">BIN_LEVEL</span> <span class="kbd">PH_LEVEL</span></p>
            </div>
            <div class="flex gap-3 rounded-lg border border-sky-500/25 bg-sky-500/5 p-3 text-xs leading-relaxed text-ink-soft">
                <span class="mt-0.5 shrink-0 text-sky-300"><svg class="h-4 w-4"><use href="#i-info"/></svg></span>
                <p>The server validates the rule and returns the result. The current backend does not store submitted rules yet, so the catalogue will not change.</p>
            </div>
            <p id="r-error" class="hidden text-sm text-rose-300" role="alert"></p>
        </div>
        <div class="flex justify-end gap-2 border-t border-line px-4 py-3 sm:px-5">
            <button type="button" class="btn-ghost" data-modal-close>Cancel</button>
            <button type="submit" class="btn-primary" id="r-submit">Validate rule</button>
        </div>
    </form>
</dialog>

<%@ include file="/WEB-INF/views/layout/footer.jspf" %>
