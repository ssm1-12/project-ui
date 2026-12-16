import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({ cacheDir: "node_modules/.vite-test", server: { middlewareMode: true, hmr: false }, appType: "custom" });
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
  id, name: id, type: "研发", owner: "小周", campaign: { id: "c", label: "应用开发" },
  status: { code }, gates, lastActivity: "2026-12-10",
});
const item = (id, projectId = "p", extra = {}) => ({
  id, projectId, gateId: "g", title: id, kind: "Risk", project: "搜索", gate: "测试",
  status: "At Risk", viewed: false, escalated: true, ...extra,
});
const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("Delayed normalizes legacy spelling and ignores custom colors in every count", () => {
  const legacy = project("old", "Delay", [gate("g", "Delay", { delayedSince: "2026-12-14" })]);
  const rows = [legacy, project("late", "Delayed")];
  assert.equal(ui.gateColor({ code: "Delay", color: "green" }), "var(--ui-light-red)");
  assert.equal(ui.gateColor({ code: "Delayed", color: "blue" }), ui.gateColor(legacy.status));
  assert.equal(statusParts(rows).length, 1);
  assert.equal(dashboardRows(rows, [], today).delayed, 1);
  assert.equal(dashboardRows(rows, [], today).late[0].viewed, false);
  assert.equal(cadenceScope(rows, today).counts.delay, 2);
});

test("Dashboard counts distinct eligible projects with escalated items and keeps every matching detail", () => {
  const active = project("p");
  const paused = { ...project("pause"), status: { code: "Pause", label: "custom" } };
  const rows = dashboardProjects([project("end", "Completed"), active, paused, active,
    { ...project("other"), isStrategy: false }, project("stop", "Stopped")]);
  assert.deepEqual(rows.map(p => p.id), ["end", "p"]);
  assert.equal(statusParts(rows).at(-1).code, "Completed");
  const data = dashboardRows(rows, [item("1"), item("2"), item("2"), item("3", "pause"),
    item("4", "p", { escalated: false }), item("5", "p", { status: "Resolved" }),
    item("6", "p", { gateId: "unknown" }), item("7", "p", { kind: "Support", status: "Finished" })], today);
  assert.deepEqual(data.risk.map(i => i.id), ["1", "2"]);
  assert.equal(projectCount(data.risk), 1);
  assert.equal(data.support.length, 0);
});

test("An explicit escalation flag takes precedence over the legacy field", () => {
  const rows = dashboardRows([project("p")], [
    item("old", "p", { escalated: undefined, escalateToLLT: true }),
    item("missing", "p", { escalated: undefined }),
    item("hidden", "p", { escalated: false, escalateToLLT: true }),
    item("shown", "p", { escalated: true, escalateToLLT: false }),
  ], today);
  assert.deepEqual(rows.risk.map(row => row.id), ["old", "shown"]);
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
    item("risk", "p", { escalated: false }), item("risk", "other")];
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
  assert.match(render(ui.DashboardTemplate, { projects: [project("p", "Delay")] }), /项目明细/);
  assert.match(render(ui.DashboardTemplate, { projects: [], sector: "旧标题" }), /<h2>旧标题<\/h2>/);
  const standalone = render(ui.CadenceTemplate, { items: [legacy,
    { ...legacy, kind: "Risk", title: "separate risk" }] });
  assert.match(standalone, /undated/);
  assert.match(standalone, /separate risk/);
  assert.match(render(ui.LedgerTemplate, { projects: [] }), /没有符合条件/);
  assert.match(render(ui.IntakeTemplate, { campaigns: [], onSubmit() {} }), />提交<\/button>/);
  assert.match(render(ui.Button, { variant: "add", children: "新增" }), /新增/);
});

test("Strict dashboard pairs campaigns with types and keeps empty authorized charts", () => {
  const types = { c: "研发", design: "设计", support: "运营", more: "研发" };
  const p = { ...project("p"), isStrategy: true };
  const rows = dashboardProjects([p, project("implicit"), { ...p, id: "other", type: "Other" },
    { ...p, id: "wrong", campaign: { id: "new", label: "Campaign" } }], types);
  assert.deepEqual(rows.map(p => p.id), ["p"]);
  const charts = chartGroups([], types);
  assert.deepEqual(charts.map(c => c.type), ["研发", "设计", "运营"]);
  assert.ok(charts.every(c => c.rows.length === 0));
  const markup = render(ui.DashboardTemplate, { projects: [p], items: [], campaignTypes: types, today });
  assert.equal(markup.match(/class="pf-chart"/g).length, 3);
  for (const { type } of charts) {
    assert.equal(markup.match(new RegExp("<h[34]>" + type, "g")).length, 1);
  }
  assert.match(markup, /aria-label="查看全部 研发 1"/);
  assert.match(markup, /aria-label="查看全部 设计 0"/);
});

test("Channel aliases share one type across all three portfolio views", () => {
  const projects = [{ ...project("left"), type: "渠道" }, { ...project("right"), type: "Channel Excellence" }];
  assert.equal(chartGroups(projects)[0].rows.length, 2);
  for (const type of projects.map(p => p.type)) {
    const authorized = dashboardProjects(projects.map(p => ({ ...p, isStrategy: true })), { c: type });
    assert.equal(authorized.length, 2);
    assert.equal(chartGroups(authorized, { c: type }).length, 1);
  }
  for (const component of [ui.LedgerTemplate, ui.CadenceTemplate]) {
    const markup = render(component, { projects, items: [], today });
    assert.doesNotMatch(markup, /aria-label="项目类型"/);
    assert.match(markup, /收起 left/);
    assert.match(markup, /收起 right/);
  }
});

test("Status components render Chinese defaults, aliases and host-provided labels", () => {
  const itemLabels = {
    "Not Started": "待处理", "In Progress": "进行中", "In progress": "进行中", Finished: "已完成",
    Delay: "已逾期", Delayed: "已逾期", "At Risk": "有风险", Resolved: "已解决",
  };
  for (const [code, label] of Object.entries(itemLabels)) {
    assert.equal(ui.itemStatusLabels[code], label);
    assert.ok(render(ui.ItemStatus, { code }).includes(">" + label + "<"));
  }
  for (const code of [...ui.gateCodes, "Delay"]) {
    assert.match(render(ui.GateStatus, { status: { code } }), />[\u4e00-\u9fff]+<\/span>/u);
  }
  const status = { code: "On Track", label: "已排期", color: "#345678" };
  assert.match(render(ui.GateStatus, { status }), /#345678.*已排期/);
  assert.equal(statusParts([{ ...project("p"), status }])[0].label, status.label);
  assert.match(render(ui.StatusTag, { label: "已排期", color: status.color }), /#345678.*已排期/);
  assert.match(render(ui.ItemStatus, { code: "Delayed", label: "等待回访" }), /等待回访/);
  assert.match(render(ui.ReviewItemCard, { item: item("记录", "p", { statusLabel: "待核实" }) }), /待核实/);
});

// Include accessible names and placeholders without checking internal field names or status codes.
function copy(markup) {
  const labels = [...markup.matchAll(/\s(?:aria-label|aria-description|title|placeholder)="([^"]+)"/g)];
  return [markup.replace(/<[^>]*>/g, " "), ...labels.map(match => match[1])].join(" ");
}

test("Status rings accept non-project units, custom segment labels and empty values", () => {
  const parts = [{ id: "published", label: "已发布", count: 3, color: "#2563eb" },
    { id: "draft", label: "草稿", count: 0, color: "#888" }];
  const markup = render(ui.StatusRing, { parts, label: "文章统计", unit: "篇", layout: "segments" });
  assert.match(markup, /aria-label="文章统计，共 3 篇"/);
  assert.match(markup, /aria-label="已发布 · 3 · 100%"/);
  assert.doesNotMatch(copy(markup), /草稿|项目|个/);
  assert.match(render(ui.StatusRing, { parts: [] }), /暂无状态数据/);
});

const sample = {
  today,
  projects: [project("搜索", "Delay", [gate("g", "Delay", { name: "测试", delayedSince: "2026-12-12" })]),
    { ...project("文档"), type: "设计" }],
  items: [item("检查", "搜索"), item("核对", "搜索"),
    item("复测", "搜索", { kind: "Action", date: today, status: "In progress" })],
  onOpenItem() {},
};
const intake = { campaigns: [{ id: "c", label: "研发", initiativeOwner: "小林", owners: [] }], onSubmit() {} };
const templates = [
  [ui.DashboardTemplate, "数据看板", sample], [ui.LedgerTemplate, "分组表格", sample],
  [ui.CadenceTemplate, "事项看板", sample], [ui.IntakeTemplate, "新建表单", intake],
];

test("Templates use Chinese headings, controls, tooltips and gallery triggers by default", () => {
  assert.deepEqual(ui.defaultTemplateLabels, {
    project: "项目", group: "分组", stage: "阶段", owner: "负责人", stageOwner: "阶段负责人", groupOwner: "分组负责人",
  });
  for (const [component, title, props] of templates) {
    const markup = render(component, props);
    assert.ok(markup.includes('<h2>' + title + '</h2>'));
    assert.ok(markup.includes('aria-label="' + title + '"'));
    assert.doesNotMatch(copy(markup), /[a-zA-Z]|战役|子项目|战略|周例?会/);
  }
  assert.match(render(ui.LedgerTemplate, sample), /aria-label="搜索 测试 风险 2"/);
  assert.match(render(ui.CadenceTemplate, sample), /aria-label="查看全部 任务 1"/);
  assert.match(render(ui.DashboardTemplate, sample), /aria-label="查看全部 风险 2"/);
  assert.match(render(ui.IntakeTemplate, intake), /分组负责人/);
});

test("Template labels apply to table columns, filters, chart units, forms and accessible names", () => {
  const labels = { project: "工单", group: "团队", stage: "节点", owner: "经办人",
    stageOwner: "复核人", groupOwner: "组长" };
  const title = "自定义标题";
  for (const [component, , props] of templates) {
    const markup = render(component, { ...props, title, labels, sector: "旧标题" });
    assert.match(markup, /<h2>自定义标题<\/h2>/);
    assert.match(markup, /aria-label="自定义标题"/);
    assert.doesNotMatch(copy(markup), /项目|分组|阶段|负责人|旧标题/);
    assert.match(markup, /aria-label="团队"/);
    if (component === ui.IntakeTemplate) {
      assert.match(markup, /输入工单名称/);
      assert.match(markup, /组长/);
      assert.match(markup, /请先选择团队/);
    } else if (component === ui.DashboardTemplate) {
      assert.match(markup, /共 1 个工单/);
    } else {
      assert.match(markup, /aria-label="工单类型"/);
      assert.match(markup, /aria-label="节点状态"/);
      assert.match(markup, /aria-label="复核人"/);
      assert.match(markup, /aria-label="经办人"/);
    }
  }
  assert.match(render(ui.IntakeTemplate, { ...intake, labels: { group: "部门" } }), /部门负责人/);
  assert.match(render(ui.LedgerTemplate, { projects: [], labels: { stage: "节点" } }), /节点负责人/);
  assert.match(render(ui.DashboardTemplate, { projects: [], labels }), /没有符合条件的工单/);
});

test("Every component page has the matching runnable source and a public export", async () => {
  const catalog = await vite.ssrLoadModule("/showcase/catalog.ts");
  const view = await vite.ssrLoadModule("/showcase/Overview.tsx");
  assert.equal(new Set(catalog.pageIds).size, catalog.pageIds.length);
  for (const id of catalog.componentIds) {
    const { label, en } = catalog.components[id];
    assert.ok(ui[en], en);
    const preview = render(view.ComponentPage, { id, theme: "amber" });
    assert.ok(preview.includes(label));
    assert.ok(preview.includes("使用代码"));
    assert.doesNotMatch(copy(preview), /Fusion|总体战略进展|战役|润滑油|LLT/i);
  }
  for (const key of catalog.templateIds) assert.ok(ui[catalog.templateInfo[key].api]);
});

test("Reusable examples support new theme and component variants", async () => {
  const { withTheme } = await vite.ssrLoadModule("/showcase/theme.tsx");
  const snippet = '<div className="ui-kit"><Button>保存</Button></div>';
  assert.equal(withTheme(snippet, "amber"), snippet);
  assert.match(withTheme(snippet, "teal"), /data-ui-theme="teal"/);
  assert.match(render(ui.StatusTag, { color: "#3982dc", label: "就绪", variant: "soft" }), /data-variant="soft"/);
  assert.match(render(ui.ChoiceButtons, { variant: "segmented", label: "状态", value: "all",
    options: [{ value: "all", label: "全部" }], onChange() {} }), /data-variant="segmented"/);
  assert.equal(ui.TaskBoardTemplate, ui.CadenceTemplate);
});
