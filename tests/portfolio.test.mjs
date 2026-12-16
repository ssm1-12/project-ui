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
  const { default: LiveDemo } = await vite.ssrLoadModule("/showcase/LiveDemo.tsx");
  assert.equal(new Set(catalog.pageIds).size, catalog.pageIds.length);
  for (const id of catalog.componentIds) {
    const { label, en } = catalog.components[id];
    assert.ok(ui[en], en);
    const preview = render(view.ComponentPage, { id, theme: "amber" });
    assert.ok(preview.includes(label));
    assert.ok(preview.includes(en));
    assert.ok(preview.includes("使用代码"));
    const demo = render(LiveDemo, { file: "components/" + en + ".tsx" });
    assert.match(demo, /class="ui-kit"/, en);
    assert.doesNotMatch(copy(preview + demo), /Fusion|总体战略进展|战役|润滑油|LLT/i);
  }
  for (const key of catalog.templateIds) assert.ok(ui[catalog.templateInfo[key].api]);
});

test("Reusable examples support new theme and component variants", async () => {
  const { withTheme } = await vite.ssrLoadModule("/showcase/theme.tsx");
  const snippet = '<div className="ui-kit"><Button>保存</Button></div>';
  assert.equal(withTheme(snippet, "amber"), snippet);
  assert.match(withTheme(snippet, "shell"), /data-ui-theme="shell"/);
  assert.match(withTheme(snippet, "teal"), /data-ui-theme="teal"/);
  assert.match(render(ui.StatusTag, { color: "#3982dc", label: "就绪", variant: "soft" }), /data-variant="soft"/);
  assert.match(render(ui.ChoiceButtons, { variant: "segmented", label: "状态", value: "all",
    options: [{ value: "all", label: "全部" }], onChange() {} }), /data-variant="segmented"/);
  assert.equal(ui.TaskBoardTemplate, ui.CadenceTemplate);
});

test("Cascader resolves complete paths and skips disabled branches in searches and keyboard navigation", async () => {
  const { resolveSelection, moveOption, visibleColumns, searchPaths } = await load("patterns/cascaderModel.ts");
  const leaf = { label: "按钮", value: "button" };
  const options = [
    { label: "设计", value: "design", children: [leaf, { ...leaf, value: "old", disabled: true }] },
    { label: "归档", value: "archive", disabled: true, children: [leaf] },
    { label: "研发", value: "react", children: [leaf] },
  ];
  assert.deepEqual(searchPaths(options, "按钮").map(row => row.path), [["design", "button"], ["react", "button"]]);
  assert.equal(searchPaths(options, "ＲＥＡＣＴ / 按钮")[0].label, "研发 / 按钮");
  assert.deepEqual(resolveSelection(options, ["design", "button"]), [options[0], leaf]);
  assert.deepEqual(resolveSelection(options, ["react"]), []);
  assert.deepEqual(resolveSelection(options, ["react", "missing"]), []);
  assert.equal(visibleColumns(options, ["archive"]).length, 1);
  const [roots, children] = visibleColumns(options, ["design"]);
  assert.deepEqual(moveOption(roots, 0, 1), ["react"]);
  assert.deepEqual(moveOption(roots, 0, -1), ["react"]);
  assert.deepEqual(moveOption(children.slice(1), -1, 1), []);
});

test("DateTimePicker validates local minutes, leap days and inclusive interval edges", async () => {
  const dates = await load("patterns/dateTime.ts");
  const min = "2028-02-29T09:30", max = "2028-02-29T10:00";
  assert.ok(dates.isLocalDateTime(min));
  for (const invalid of ["2026-02-29T09:30", "2028-01-01T24:00", min + "Z", min.slice(0, 10)]) {
    assert.equal(dates.isLocalDateTime(invalid), false);
  }
  assert.equal(dates.addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(dates.addDays("2028-02-29", 1), "2028-03-01");
  assert.equal(dates.calendarRows("2028-02-29").flat().length, 42);
  assert.equal(dates.dateTimeRange(max, min), null);
  const range = dates.dateTimeRange(min, max);
  const available = (value, part) => dates.timeOptions(value, part, range).filter(x => !x.disabled).map(x => x.text);
  assert.deepEqual(available(min, "hour"), ["09", "10"]);
  assert.equal(available(min, "minute")[0], "30");
  assert.deepEqual(available(max, "minute"), ["00"]);
  const field = render(ui.DateTimePicker, { label: "时间", value: min, min: max, onChange() {} });
  assert.match(field, /aria-invalid="true"/);
});

test("Transfer preserves the selected order, resolves duplicate IDs and displays empty and locked options", () => {
  const options = [{ id: "a", label: "名称" }, { id: "b", label: "编号", disabled: true }, { id: "b", label: "重复" }];
  const html = render(ui.Transfer, { options, value: ["missing", "b", "a", "a"], onChange() {} });
  assert.match(html, /暂无数据/);
  assert.match(html, /disabled=""[^>]*\/><span>编号<.*名称/);
  assert.doesNotMatch(html, /重复|missing/);
  assert.equal(html.match(/>名称</g).length, 1);
});

test("Rate renders half stars, text, and an accessible bounded value", () => {
  const props = { label: "体验", allowHalf: true, texts: ["很差", "差", "一般", "满意", "很满意"] };
  const html = render(ui.Rate, { ...props, value: 3.5 });
  assert.match(html, /aria-valuenow="3.5"/);
  assert.match(html, /aria-valuetext="3.5 分 满意"/);
  assert.match(html, /aria-readonly="true"/);
  assert.match(render(ui.Rate, { ...props, value: 999 }), /aria-valuenow="5"/);
  assert.match(render(ui.Rate, { ...props, value: NaN }), /未评分/);
});

test("Carousel and Collapse handle empty, single and controlled selections", () => {
  const items = ["a", "b"].map(id => ({ id, label: id, title: id, content: "内容" + id }));
  assert.equal(render(ui.Carousel, { label: "轮播", items: [] }), "");
  assert.doesNotMatch(render(ui.Carousel, { label: "轮播", items: items.slice(0, 1) }), /下一张/);
  const html = render(ui.Carousel, { label: "轮播", items, value: "b", loop: false });
  assert.match(html, /内容b/);
  assert.doesNotMatch(html, /内容a/);
  assert.match(html, /aria-label="下一张" disabled/);
  const props = { label: "帮助", items, value: ["missing", "a", "a", "b"] };
  assert.match(render(ui.Collapse, props), /内容a.*内容b/);
  assert.doesNotMatch(render(ui.Collapse, { ...props, accordion: true }), /内容b/);
});

test("Navigation handles unavailable tabs and exposes the current step", () => {
  const items = [
    { id: "draft", title: "草稿", label: "草稿", disabled: true, content: "不展示" },
    { id: "ready", title: "就绪", label: "就绪", content: "当前面板" },
  ];
  const tabs = render(ui.Tabs, { items, label: "资料", defaultValue: "draft" });
  assert.match(tabs, /当前面板/);
  assert.doesNotMatch(tabs, /不展示/);
  const steps = render(ui.Steps, { label: "资料", items, value: "ready" });
  assert.equal(steps.match(/aria-current="step"/g).length, 1);
  assert.doesNotMatch(steps, /<button/);
  assert.match(render(ui.Steps, { label: "资料", items, value: "ready", onChange() {} }), /<button[^>]*disabled/);
});

test("Feedback components expose labelled loading, completion, error and empty states", () => {
  const alert = render(ui.Alert, { tone: "error", title: "保存失败", onClose() {} });
  assert.match(alert, /role="alert"/);
  assert.match(alert, /aria-label="关闭提示"/);
  assert.match(render(ui.Empty, { variant: "search", title: "没有匹配结果", action: "重置" }), /没有匹配结果.*重置/);
  assert.match(render(ui.Progress, { max: 10, value: 20, label: "进度" }), /aria-valuenow="10".*100%/);
  assert.doesNotMatch(render(ui.Progress, { value: NaN, label: "未知" }), /aria-valuenow/);
  assert.match(render(ui.Skeleton, { loading: true, children: "内容" }), /正在加载/);
  assert.equal(render(ui.Skeleton, { loading: false, children: "内容" }), "内容");
  assert.doesNotMatch(render(ui.Rate, { label: "评分", value: 4, texts: ["较差"] }), /未评分/);
});

test("Catalog search resolves bilingual labels, normalized keywords and all component and page references", async () => {
  const catalog = await vite.ssrLoadModule("/showcase/catalog.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { default: LiveDemo } = await vite.ssrLoadModule("/showcase/LiveDemo.tsx");
  assert.equal(searchPages(" ＤａｔｅＴｉｍｅＰｉｃｋｅｒ  日期时间选择器 ")[0], "datetime");
  assert.equal(searchPages("轮播")[0], "carousel");
  assert.equal(searchPages("导出 CSV")[0], "report");
  assert.equal(searchPages("资料不可能存在的关键词").length, 0);
  assert.deepEqual(searchPages("DashboardTemplate", "components"), []);
  for (const id of catalog.componentIds) {
    const { label, en, group } = catalog.components[id];
    assert.equal(searchPages(en + " " + label)[0], id);
    assert.equal(searchPages(label + en)[0], id);
    assert.ok(catalog.categoryIds.includes(group));
  }
  for (const id of catalog.exampleIds) {
    assert.ok(catalog.pages[id]);
    for (const key of catalog.pageParts[id]) assert.ok(catalog.components[key]);
    const name = id === "report" ? "Report" : catalog.templateInfo[id].api.replace(/Template$/, "");
    assert.match(render(LiveDemo, { file: name + "Example.tsx" }), /class="ui-kit"/);
  }
});

test("Skills have their own entry, discoverable downloads and two project demos", async () => {
  const catalog = await vite.ssrLoadModule("/showcase/catalog.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { Skills } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const { Overview } = await vite.ssrLoadModule("/showcase/Overview.tsx");
  const { skillFiles } = await vite.ssrLoadModule("/showcase/skillFiles.ts");
  assert.ok(catalog.isPage("skills"));
  assert.ok(!catalog.isComponent("skills") && !catalog.isTemplate("skills"));
  assert.equal(searchPages("Skills")[0], "skills");
  for (const term of ["$project-demo", "快速原型", "门店", "业务逻辑"]) {
    assert.equal(searchPages(term)[0], "skills/project-demo");
    assert.ok(!searchPages(term, "components").some(key => key.startsWith("skills")));
  }
  assert.equal(searchPages("UI 组件库")[0], "components");
  const home = render(Overview, {});
  const { skillIds, skillInfo } = await vite.ssrLoadModule("/showcase/skillCatalog.ts");
  const { SkillDetail } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const directory = render(Skills, {});
  assert.equal(directory.match(/class="sk-card"/g).length, skillIds.length);
  assert.deepEqual(skillIds, ["project-demo", "prototype-design", "antigravity-codex",
    "databricks-sp-migration", "ai-summary-toolkit", "rapid-app-engineering", "shell-promo"]);
  assert.doesNotMatch(directory, /<footer|原型与验证|团队自研|研发协作|lukaixin/);
  assert.ok(home.includes(skillIds.length + " 个技能"));
  assert.doesNotMatch(directory, /<textarea|<iframe/);
  for (const id of skillIds) {
    const item = skillInfo(id);
    const route = "skills/" + id;
    assert.ok(catalog.isPage(route));
    assert.ok(directory.includes('href="#' + route + '"'));
    assert.equal(searchPages(item.en)[0], route);
    assert.equal(searchPages(item.label)[0], route);
    assert.deepEqual(searchPages(item.en, "components"), []);
    const detail = render(SkillDetail, { id, drafts: { current: {} } });
    assert.ok(detail.includes('href="' + item.archive + '"'));
    assert.ok(detail.includes('download="' + id + '.zip"'));
    assert.ok(detail.includes('>' + item.en + ' '));
    if (id === "antigravity-codex") {
      assert.ok(detail.includes(item.source.url));
      assert.match(item.source.url, /^https:\/\/github.com\/lukaixin\/antigravity--codex\/tree\/[0-9a-f]{40}\/.+\/skills$/);
      assert.match(detail, /MIT/);
      assert.doesNotMatch(detail, /<iframe|门店开业计划/);
    }
  }
  assert.ok(!catalog.isPage("skills/__proto__"));
  const page = render(SkillDetail, { id: "project-demo", drafts: { current: {} } });
  assert.match(home, /href="#components"/);
  assert.match(home, /href="#skills"/);
  for (const url of [skillFiles.v1, skillFiles.v2]) assert.ok(page.includes('href="' + url + '"'));
  assert.match(page, /download="project-demo.zip"/);
  assert.doesNotMatch(copy(home + page), /Knowledge|知识库|业务问题卡|项目复盘|Databricks/i);
});

test("Prototype design connects review sketches to interactive cases without the retired document generator", async () => {
  const { skillFiles } = await vite.ssrLoadModule("/showcase/skillFiles.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { SkillDetail, Skills } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const id = "prototype-design";
  for (const term of ["$prototype-design", "原型设计", "线框图", "用户流程", "看板下钻", "方案试选"]) {
    assert.equal(searchPages(term)[0], "skills/" + id);
  }
  assert.deepEqual(searchPages("$html-prototype"), []);
  const detail = render(SkillDetail, { id, drafts: { current: {} } });
  assert.ok(detail.includes('href="' + skillFiles.designBoard + '"'));
  assert.ok(detail.includes('href="#portfolio"'));
  assert.match(detail, /原型设计示例/);
  for (const term of ["看板下钻", "方案试选", "查看设计稿", "新建原型", "梳理流程", "原型改版"]) {
    assert.ok(detail.includes(term));
  }
  assert.doesNotMatch(detail, /<iframe|体验原型|门店开业计划|Python|antigravity-codex/);
  assert.doesNotMatch(render(Skills, {}) + detail, /html-prototype|venue[.]html|单文件 HTML|通用 HTML 原型/);
});

test("New skill drawers use their own samples, commands and task-specific search terms", async () => {
  const { skillInfo } = await vite.ssrLoadModule("/showcase/skillCatalog.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { SkillDetail } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const { SkillSample } = await vite.ssrLoadModule("/showcase/SkillSamples.tsx");
  for (const [id, query, example] of [
    ["databricks-sp-migration", "Lakebridge", "MERGE"],
    ["ai-summary-toolkit", "会议纪要", "开放日"],
    ["rapid-app-engineering", "全栈应用工程", "任务管理系统"],
    ["shell-promo", "分镜", "01:00"],
  ]) {
    const info = skillInfo(id);
    const detail = render(SkillDetail, { id, drafts: { current: {} } });
    assert.ok(searchPages(query).includes("skills/" + id));
    assert.ok(!searchPages("门店").includes("skills/" + id));
    assert.doesNotMatch(detail, /<iframe|GitHub 源码|门店开业|体验原型|项目组合看板|[$]project-demo/);
    assert.ok(detail.includes('aria-controls="example-' + id + '"'));
    assert.equal(info.workflows.length, id === "rapid-app-engineering" ? 4 : 3);
    for (const [index, flow] of info.workflows.entries()) {
      const draft = { current: index, texts: info.workflows.map(w => info.en + " " + w.prompt) };
      const state = render(SkillDetail, { id, drafts: { current: { [id]: draft } } });
      assert.ok(state.includes(flow.output) && state.includes(flow.requirements));
      assert.ok(state.includes(draft.texts[index]));
    }
    assert.ok(render(SkillSample, { id }).includes(example));
  }
});

test("Rapid App Engineering routes all four modes through one installable skill", async () => {
  const { skillInfo, skillIds, isSkillPage } = await vite.ssrLoadModule("/showcase/skillCatalog.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const id = "rapid-app-engineering";
  assert.deepEqual(skillIds.filter(key => key.startsWith("rapid-")), [id]);
  assert.ok(!isSkillPage("skills/rapid-engineering"));
  const info = skillInfo(id);
  assert.equal(info.label, "Rapid App Engineering");
  assert.deepEqual(info.workflows.map(w => w.label), ["项目初始化", "功能开发", "部署交付", "只读审查"]);
  for (const [i, mode] of ["init", "develop", "deploy", "audit"].entries()) {
    assert.ok(info.workflows[i].prompt.includes(" " + mode + " "));
    assert.ok(searchPages(mode).includes("skills/" + id));
  }
  for (const query of ["$rapid-app-engineering", "Rapid App Engineering", "rapid-engineering", "$rapid-engineering", "Docker Compose", "FastAPI", "只读审查"]) {
    assert.equal(searchPages(query)[0], "skills/" + id);
  }
});

test("Four Antigravity workflows share one installable skill and search destination", async () => {
  const { skillInfo } = await vite.ssrLoadModule("/showcase/skillCatalog.ts");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { SkillDetail } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const id = "antigravity-codex";
  const info = skillInfo(id);
  const detail = render(SkillDetail, { id, drafts: { current: {} } });
  assert.deepEqual(info.workflows.map(flow => flow.label), ["交互设计", "任务编排", "体验验收", "决策记录"]);
  assert.equal(info.source.repo, "lukaixin/antigravity--codex");
  assert.ok(detail.includes(info.source.readme));
  assert.ok(detail.includes('download="antigravity-codex.zip"'));
  for (const flow of info.workflows) {
    assert.ok(detail.includes(flow.label));
    assert.equal(searchPages(flow.upstream)[0], "skills/" + id);
    assert.ok(flow.requirements && flow.prompt && flow.output);
  }
  for (const term of ["lukaixin", "Antigravity", info.source.repo, "研发协作", "任务编排", "MyAss"]) {
    assert.deepEqual(searchPages(term), ["skills/" + id]);
    assert.deepEqual(searchPages(term, "components"), []);
  }
  for (const term of ["$pm-retro", "pm-skills", "$web-performance", "web-quality-skills"]) {
    assert.deepEqual(searchPages(term), []);
  }
});

test("Skills preview the packaged prototype and keep the interactive comparison in its own tab", async () => {
  const { SkillDetail } = await vite.ssrLoadModule("/showcase/Skills.tsx");
  const { skillFiles } = await vite.ssrLoadModule("/showcase/skillFiles.ts");
  const page = render(SkillDetail, { id: "project-demo", drafts: { current: {} } });
  const [intro, start, compare] = page.split(/<div (?=[^>]*role="tabpanel")/);
  assert.ok(intro.includes('src="' + skillFiles.v1 + '"'));
  assert.ok(intro.includes('href="' + skillFiles.v1 + '"'));
  assert.match(intro, /<iframe [^>]*sandbox="allow-scripts"[^>]*tabindex="-1"/);
  assert.match(start, /^data-state="active"/);
  assert.match(start, /<textarea[^>]*>\$project-demo/);
  assert.doesNotMatch(intro + start, /type="checkbox"/);
  assert.match(compare, /^data-state="inactive"/);
  assert.match(compare, /type="checkbox"/);
  assert.match(compare, /2<small>家/);
  assert.match(compare, /3<small>条/);
  for (const demo of [skillFiles.v1, skillFiles.v2]) assert.ok(compare.includes('href="' + demo + '"'));
});

test("Navigation starts collapsed on overview and reveals only the requested module on deep links", async () => {
  const { Navigation } = await vite.ssrLoadModule("/showcase/Navigation.tsx");
  const overview = render(Navigation, { page: "overview" });
  assert.equal(overview.match(/class="lab-module-trigger"/g).length, 3);
  assert.equal(overview.match(/aria-expanded="false"/g).length, 3);
  assert.doesNotMatch(overview, /href="#(?:components|guide|intake|skills)"/);
  for (const page of ["components", "guide", "button", "cascader", "intake", "examples", "portfolio", "studio", "skills"]) {
    const nav = render(Navigation, { page });
    assert.equal(nav.match(/data-expanded="true"/g).length, 1);
    assert.ok(nav.includes('href="#' + page + '" aria-current="page"'), page);
    if (page === "button") {
      assert.match(nav, /href="#input"/);
      assert.doesNotMatch(nav, /href="#(?:people|skills|report)"/);
    }
  }
});


test("The prototype gallery links interactive cases separately from the React examples", async () => {
  const catalog = await vite.ssrLoadModule("/showcase/catalog.ts");
  const { Examples } = await vite.ssrLoadModule("/showcase/Overview.tsx");
  const { searchPages } = await vite.ssrLoadModule("/showcase/search.ts");
  const { Navigation } = await vite.ssrLoadModule("/showcase/Navigation.tsx");
  const gallery = render(Examples, {});
  const nav = render(Navigation, { page: "examples" });
  for (const id of [...catalog.prototypeIds, ...catalog.exampleIds]) {
    assert.ok(gallery.includes('href="#' + id + '"'));
    assert.ok(nav.includes('href="#' + id + '"'));
  }
  assert.equal(searchPages("吉祥物")[0], "studio");
  assert.equal(searchPages("板块矩阵")[0], "portfolio");
  assert.equal(catalog.prototypeIds.length, 2);
  for (const id of catalog.prototypeIds) assert.ok(!catalog.isTemplate(id));
  const { PortfolioStudio } = await vite.ssrLoadModule("/showcase/prototypes/PortfolioStudio.tsx");
  const { BrandStudio } = await vite.ssrLoadModule("/showcase/prototypes/BrandStudio.tsx");
  const portfolio = render(PortfolioStudio, {});
  assert.match(copy(portfolio), /零售拓展/);
  assert.equal(portfolio.match(/class="port-project"/g).length, 3);
  const studio = render(BrandStudio, {});
  for (const name of ["小狐狸", "小兔子", "小熊", "随行纸杯", "帆布手袋", "手账贴纸"]) assert.ok(copy(studio).includes(name));
  assert.doesNotMatch(copy(studio + portfolio), /Fusion Tracker|OnePage|润滑油|战略战役/i);
});
