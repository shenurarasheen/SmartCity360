<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ include file="/WEB-INF/views/layout/header.jspf" %>

<!-- KPIs -->
<section class="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Case summary">
    <div class="kpi"><p class="kpi-label">Cases</p><p class="kpi-value" id="kpi-total">0</p><p class="kpi-foot" id="kpi-total-foot">no complaints loaded</p></div>
    <div class="kpi"><p class="kpi-label">Local Staff</p><p class="kpi-value text-sky-300" id="kpi-local">0</p><p class="kpi-foot">resolved at first line</p></div>
    <div class="kpi"><p class="kpi-label">Supervisor</p><p class="kpi-value text-amber-300" id="kpi-sup">0</p><p class="kpi-foot">escalated once</p></div>
    <div class="kpi"><p class="kpi-label">City Manager</p><p class="kpi-value text-rose-300" id="kpi-mgr">0</p><p class="kpi-foot">escalated twice</p></div>
</section>

<div class="grid items-start gap-6 xl:grid-cols-5">
    <!-- Intake form -->
    <section class="card xl:col-span-2" aria-labelledby="form-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="form-title">File a complaint</h2>
                <p class="card-sub"><span class="font-mono">POST /govern/complain</span></p>
            </div>
        </div>
        <form id="form-complaint" class="card-body space-y-4" novalidate>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="field-label" for="c-name">Resident name</label>
                    <input id="c-name" name="name" type="text" class="field" placeholder="e.g. Nimali Perera" maxlength="80" required autocomplete="off">
                </div>
                <div>
                    <label class="field-label" for="c-loc">Location</label>
                    <input id="c-loc" name="location" type="text" class="field" placeholder="e.g. Main Street" maxlength="80" required autocomplete="off">
                </div>
            </div>
            <div>
                <label class="field-label" for="c-type">Issue type</label>
                <select id="c-type" name="issueType" class="field" required></select>
                <p class="field-hint" id="c-hint"></p>
            </div>
            <div>
                <label class="field-label" for="c-text">Description</label>
                <textarea id="c-text" name="complaint" rows="4" class="field resize-y" placeholder="What happened, and where exactly?" maxlength="500" required></textarea>
            </div>
            <p id="c-error" class="hidden text-sm text-rose-300" role="alert"></p>
            <div class="flex justify-end gap-2">
                <button type="reset" class="btn-ghost">Reset</button>
                <button type="submit" class="btn-primary" id="c-submit"><svg class="h-4 w-4"><use href="#i-send"/></svg>Submit complaint</button>
            </div>
        </form>
    </section>

    <!-- Route -->
    <section class="card xl:col-span-3" aria-labelledby="route-title">
        <div class="card-head">
            <div>
                <h2 class="card-title" id="route-title">Escalation route</h2>
                <p class="card-sub" id="route-sub">Submit a complaint to see how it is routed.</p>
            </div>
        </div>
        <div class="card-body">
            <div id="route"></div>
            <p class="field-label mt-6">Handling trace</p>
            <ol id="trace" class="space-y-2 text-sm"></ol>
        </div>
    </section>
</div>

<!-- Cases -->
<section class="card" aria-labelledby="cases-title">
    <div class="card-head">
        <div>
            <h2 class="card-title" id="cases-title">Complaint cases</h2>
            <p class="card-sub" id="cases-sub">The API returns the full handling log with each submission.</p>
        </div>
        <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div id="case-filter" class="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs" role="group" aria-label="Filter by handler">
                <button type="button" data-f="all" class="rounded-md px-2.5 py-1.5 font-medium">All</button>
                <button type="button" data-f="Local Staff" class="rounded-md px-2.5 py-1.5 font-medium">Local</button>
                <button type="button" data-f="Supervisor" class="rounded-md px-2.5 py-1.5 font-medium">Supervisor</button>
                <button type="button" data-f="City Manager" class="rounded-md px-2.5 py-1.5 font-medium">Manager</button>
            </div>
            <div class="relative grow sm:grow-0">
                <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"><use href="#i-search"/></svg>
                <input id="case-search" type="search" class="field pl-9 sm:w-56" placeholder="Search cases…" aria-label="Search cases">
            </div>
        </div>
    </div>
    <div id="case-table"></div>
</section>

<%@ include file="/WEB-INF/views/layout/footer.jspf" %>
