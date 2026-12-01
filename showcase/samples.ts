import type { GateCode, IntakeCampaign, ItemCode, ItemKind, PortfolioProject, ReviewItem } from "../src";

export const campaigns: IntakeCampaign[] = [
  { id: "supply", label: "供应链提效", owners: [{ id: "a", label: "项目组 A" }, { id: "b", label: "项目组 B" }] },
  { id: "channels", label: "渠道协同", owners: [{ id: "c", label: "渠道小组" }] },
  { id: "circular", label: "循环运营", owners: [{ id: "d", label: "运营小组" }] },
];

function project(id: string, name: string, campaign: IntakeCampaign, code: GateCode, end: string): PortfolioProject {
  const owner = campaign.owners[0].label;
  return { id, name, campaign, owner, status: { code }, gates: [
    { id: id + "-g1", name: "G1 · 方案确认", owner, status: { code: "Completed" }, planEnd: "2026-10-30" },
    { id: id + "-g2", name: "G2 · 试点实施", owner, status: { code }, planEnd: end, children: [
      { id: id + "-g2-1", name: "G2-1 · 现场验证", owner, status: { code }, planEnd: end },
    ] },
  ] };
}
export const projects = [
  project("p1", "仓配流程优化", campaigns[0], "On Track", "2026-12-15"),
  project("p2", "试点渠道拓展", campaigns[1], "Need Attention", "2026-12-08"),
  project("p3", "包装循环验证", campaigns[2], "Delay", "2026-11-26"),
  project("p4", "库存可视化", campaigns[0], "On Track", "2026-12-18"),
  project("p5", "门店协作试点", campaigns[1], "On Track", "2026-12-10"),
  project("p6", "区域补货机制", campaigns[0], "Completed", "2026-11-20"),
];

function item(id: string, kind: ItemKind, title: string, p: number, status: ItemCode, viewed: boolean, note: string): ReviewItem {
  const project = projects[p];
  return { id, kind, title, project: project.name, gate: "G2", owner: project.owner, date: "2026-12-08",
    dateLabel: kind === "Risk" ? "登记" : "截止", status, viewed, note };
}
export const reviewItems = [
  item("a1", "Action", "确认仓配试点范围", 0, "On Track", false, "汇总两个试点站的交接清单，在本次周会上确认范围。"),
  item("a2", "Action", "回收首轮渠道反馈", 1, "Need Attention", true, "整理本轮验证意见，更新下一阶段的行动安排。"),
  item("r1", "Risk", "材料交付窗口偏紧", 2, "Need Attention", false, "替代批次正在确认，需同步更新验证排期。"),
  item("r2", "Risk", "基础数据准备不足", 3, "On Track", true, "已补充校验清单，等待本周抽样结果。"),
  item("s1", "Support", "协调试点培训资源", 4, "On Track", false, "申请跨小组支持，安排试点门店的首场培训。"),
];
