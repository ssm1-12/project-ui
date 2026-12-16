import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
after(() => vite.close());
const load = file => vite.ssrLoadModule("/src/" + file);
const ui = await load("index.ts");
const { dashboardProjects, dashboardRows, statusParts, projectCount, chartGroups } = await load("templates/dashboard.ts");
const { cadenceScope, selectCard, changeFilters, togglePreset } = await load("templates/cadence.ts");
const { ledgerData, ledgerRows, blankFilters, openItemsByGate } = await load("templates/ledger.ts");
const { openItems, weekOf, weeklyItems } = await load("domain/reviews.ts");

const today = "2026-12-16";
const gate = (id, code = "On Track", extra = {}) => ({ id, name: id, status: { code }, ...extra });
const project = (id, code = "On Track", gates = [gate("g", code)]) => ({
  id, name: id, type: "Compass", owner: "Owner", campaign: { id: "c", label: "Campaign" },
  status: { code }, gates, lastActivity: "2026-12-10",
});
const item = (id, projectId = "p", extra = {}) => ({
  id, projectId, gateId: "g", title: id, kind: "Risk", project: "Same", gate: "Same",
  status: "At Risk", viewed: false, escalateToLLT: true, ...extra,
});
const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("Delayed normalizes legacy spelling and ignores custom colors in every count", () => {
  const legacy = project("old", "Delay", [gate("g", "Delay", { delayedSince: "2026-12-14" })]);
  const rows = [legacy, project("late", "Delayed")];
  assert.equal(ui.gateColor({ code: "Delay", color: "green" }), "var(--fusion-light-red)");
  assert.equal(ui.gateColor({ code: "Delayed", color: "blue" }), ui.gateColor(legacy.status));
  assert.equal(statusParts(rows).length, 1);
  assert.equal(dashboardRows(rows, [], today).delayed, 1);
  assert.equal(dashboardRows(rows, [], today).late[0].viewed, false);
  assert.equal(cadenceScope(rows, today).counts.delay, 2);
});

test("Dashboard counts distinct strategic projects with open LLT items and keeps every matching detail", () => {
  const active = project("p");
  const paused = { ...project("pause"), status: { code: "Pause", label: "custom" } };
  const rows = dashboardProjects([project("end", "Completed"), active, paused, active,
    { ...project("other"), isStrategy: false }, project("stop", "Stopped")]);
  assert.deepEqual(rows.map(p => p.id), ["end", "p"]);
  assert.equal(statusParts(rows).at(-1).code, "Completed");
  const data = dashboardRows(rows, [item("1"), item("2"), item("2"), item("3", "pause"),
    item("4", "p", { escalateToLLT: false }), item("5", "p", { status: "Resolved" }),
    item("6", "p", { gateId: "unknown" }), item("7", "p", { kind: "Support", status: "Finished" })], today);
  assert.deepEqual(data.risk.map(i => i.id), ["1", "2"]);
  assert.equal(projectCount(data.risk), 1);
  assert.equal(data.support.length, 0);
});

test("Cadence includes mixed delayed projects but drills only to active tracking leaves", () => {
  const mixed = project("mixed", "Delayed", [gate("a", "Delayed"), gate("b")]);
  const parent = gate("root", "On Track", { planStart: today, children: [gate("leaf")] });
  const fresh = project("fresh", "On Track", [parent]);
  const rows = [mixed, fresh, { ...project("old"), lastActivity: "2026-12-09" },
    { ...project("unknown"), lastActivity: undefined }];
  const board = cadenceScope(rows, today);
  assert.deepEqual(board.counts, { all: 4, tracking: 4, focus: 1, delay: 1, stale: 2 });
  const model = ledgerData(rows);
  function selected(card) {
    const s = selectCard(card);
    return ledgerRows(model.groups, blankFilters, new Set(s.statuses), new Set(),
      (p,g) => board.matches(s, p, g)).rows.map(r => r.path.gate.id);
  }
  assert.deepEqual(selected("tracking"), ["b", "leaf", "g", "g"]);
  assert.deepEqual(selected("focus"), ["leaf"]);
  assert.deepEqual(selected("delay"), ["a"]);
  assert.equal(changeFilters(selectCard("delay")).card, undefined);
  assert.deepEqual(changeFilters(selectCard("delay"), ["Completed"]).statuses, ["Completed"]);
  assert.deepEqual(togglePreset(selectCard("focus"), "stale").presets, ["stale"]);
});

test("Weekly actions respect dates through Sunday while the ledger includes all open actions", () => {
  assert.deepEqual(weekOf("2027-01-03"), { today: "2027-01-03", start: "2026-12-28", end: "2027-01-03" });
  const actions = ["2026-12-15", today, "2026-12-20", "2026-12-21", "", "2026-02-30"].map((date, i) =>
    item(String(i), "p", { kind: "Action", status: "In Progress", date }));
  const rows = [...actions, actions[0], item("closed", "p", { kind: "Action", status: "Finished", date: today }),
    item("risk", "p", { escalateToLLT: false }), item("risk", "other")];
  const weekly = weeklyItems(openItems(rows, [project("p")]), today);
  assert.deepEqual(weekly.overdue.map(i => i.id), ["0"]);
  assert.deepEqual(weekly.due.map(i => i.id), ["1", "2"]);
  assert.equal(weekly.Risk.length, 1);
  assert.equal(openItemsByGate(rows)("p", "g", "Action").length, 6);
  assert.equal(openItems(rows).filter(i => i.id === "risk").length, 2);
});

test("Ledger keeps parents out of choices, filters by leaf description, and folds projects", () => {
  const p = project("p", "On Track", [gate("parent", "On Track", { children: [
    gate("a", "On Track", { description: "现场验证" }), gate("b", "Delay"),
  ] })]);
  const model = ledgerData([p, p]);
  assert.deepEqual(model.stage.map(s => s.id), ["a", "b"]);
  const codes = new Set(ui.gateCodes);
  const result = ledgerRows(model.groups, { ...blankFilters, query: "现场" }, codes, new Set());
  assert.equal(result.rows[0].path.gate.id, "a");
  const folded = ledgerRows(model.groups, blankFilters, codes, new Set(["p"]));
  assert.equal(folded.count, 1);
  assert.equal(folded.rows[0].count, 2);
});

test("Legacy project-only and item-only hosts can render without a browser or new fields", () => {
  const legacy = { ...item("undated"), kind: "Action", status: "On Track", gateId: undefined, projectId: undefined };
  assert.match(render(ui.DashboardTemplate, { projects: [project("p", "Delay")] }), /子项目明细/);
  const standalone = render(ui.CadenceTemplate, { items: [legacy,
    { ...legacy, kind: "Risk", title: "separate risk" }] });
  assert.match(standalone, /undated/);
  assert.match(standalone, /separate risk/);
  assert.match(render(ui.LedgerTemplate, { projects: [] }), /没有符合条件/);
  assert.match(render(ui.IntakeTemplate, { campaigns: [], onSubmit() {} }), /提交项目/);
  assert.match(render(ui.Button, { variant: "add", children: "新增" }), /新增/);
});

test("Strict dashboard pairs campaigns with types and keeps empty authorized charts", () => {
  const types = { c: "Compass", cost: "Cost Saving", channel: "渠道" };
  const p = { ...project("p"), isStrategy: true };
  const rows = dashboardProjects([p, project("implicit"), { ...p, id: "other", type: "Other" },
    { ...p, id: "wrong", campaign: { id: "new", label: "Campaign" } }], types);
  assert.deepEqual(rows.map(p => p.id), ["p"]);
  const charts = chartGroups([], types).flatMap(g => g.charts);
  assert.deepEqual(charts.map(c => c.type), ["Compass", "Cost Saving", "Channel Excellence"]);
  assert.ok(charts.every(c => c.rows.length === 0));
});

test("Channel aliases share one type across all three portfolio views", () => {
  const projects = [{ ...project("left"), type: "渠道" }, { ...project("right"), type: "Channel Excellence" }];
  assert.equal(chartGroups(projects)[0].charts[0].rows.length, 2);
  for (const component of [ui.LedgerTemplate, ui.CadenceTemplate]) {
    const markup = render(component, { projects, items: [], today });
    assert.doesNotMatch(markup, /aria-label="项目类型"/);
    assert.match(markup, /收起 left/);
    assert.match(markup, /收起 right/);
  }
});
