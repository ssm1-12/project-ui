import type { GateCode, IntakeCampaign, ItemCode, ItemKind, PortfolioProject, ReviewItem } from "../src";

// A fixed Wednesday makes week boundaries, dates and overdue counts reproducible.
export const today = "2026-12-16";
export const campaigns: IntakeCampaign[] = [
  { id: "supply", label: "供应链提效", initiativeOwner: "许安", owners: [
    { id: "a", label: "陈青", email: "qing@example.test" }, { id: "b", label: "林舟", email: "zhou@example.test" },
  ] },
  { id: "circular", label: "循环运营", initiativeOwner: "周玥", owners: [
    { id: "c", label: "李晴", email: "li@example.test" }, { id: "d", label: "方源", email: "fang@example.test" },
  ] },
  { id: "channels", label: "渠道协同", initiativeOwner: "罗宁", owners: [
    { id: "e", label: "沈帆", email: "fan@example.test" }, { id: "f", label: "余禾", email: "he@example.test" },
  ] },
];
const types = ["Compass", "Cost Saving", "Channel Excellence"];
export const campaignTypes = Object.fromEntries(campaigns.map((campaign, i) => [campaign.id, types[i]]));
function project(id: string, name: string, group: number, code: GateCode, due: string, stale = false): PortfolioProject {
  const campaign = campaigns[group];
  const index = Number(id.slice(1)) % 2;
  const owner = campaign.owners[index].label;
  const partner = campaign.owners[1 - index].label;
  const phase = ["D", "G", "P"][group];
  const next = code === "Delayed" || code === "Need Attention" ? "On Track" : code;
  return {
    id, name, owner, campaign, isStrategy: true, type: types[group], status: { code },
    lastActivity: stale ? "2026-12-08" : "2026-12-15",
    gates: [
      { id: "g1", name: phase + "1", description: "方案确认", owner, planEnd: "2026-11-18", status: { code: "Completed" } },
      { id: "g2", name: phase + "2", description: "试点实施", owner, status: { code }, children: [
        { id: "verify", name: phase + "2-1", description: "现场验证", owner: partner, planEnd: due, status: { code },
          delayedSince: code === "Delayed" ? due : undefined, viewed: group === 1 },
        { id: "review", name: phase + "2-2", description: "复盘评估", owner,
          planEnd: code === "Completed" ? "2026-11-30" : "2026-12-29", status: { code: next } },
      ] },
    ],
  };
}

export const projects = [
  project("p1", "仓配流程优化", 0, "On Track", "2026-12-18"),
  project("p2", "末端配送试点", 0, "Need Attention", "2026-12-17"),
  project("p3", "库存可视化", 0, "Delayed", "2026-12-11", true),
  project("p4", "调拨流程标准化", 0, "Completed", "2026-11-26"),
  project("p5", "区域补货机制", 0, "On Track", "2026-12-25", true),
  project("p6", "托盘循环试点", 1, "Delayed", "2026-12-14"),
  project("p7", "包装材料优化", 1, "On Track", "2026-12-18"),
  project("p8", "运输线路整合", 1, "On Track", "2026-12-23"),
  project("p9", "试点渠道拓展", 2, "Need Attention", "2026-12-18"),
  project("p10", "门店协作试点", 2, "On Track", "2026-12-21"),
  project("p11", "渠道物料更新", 2, "Completed", "2026-11-28"),
];

function item(id: string, kind: ItemKind, title: string, projectId: string, status: ItemCode,
  date: string, note: string, viewed = false, escalateToLLT = false): ReviewItem {
  const project = projects.find(row => row.id === projectId)!;
  const gate = project.gates[1].children![0];
  return { id, projectId, gateId: gate.id, project: project.name, gate: gate.name, title, kind, note, date,
    owner: kind === "Risk" ? undefined : gate.owner, status, viewed, escalateToLLT };
}
export const reviewItems: ReviewItem[] = [
  item("a1", "Action", "确认仓配试点范围", "p1", "Delayed", "2026-12-13", "汇总两个试点站的交接清单。"),
  item("a2", "Action", "回收配送时效记录", "p2", "In Progress", "2026-12-16", "核对首轮路线验证结果。"),
  item("a3", "Action", "校验库存样本", "p3", "Delayed", "2026-12-12", "补充抽样记录和差异原因。", true),
  { ...item("a4", "Action", "更新试点排期", "p1", "In Progress", "2026-12-18", "已收到两地排班表。", true),
    dateChangeReason: "配合仓库盘点" },
  item("a5", "Action", "提交复盘报告", "p1", "Not Started", "2026-12-23", "整理试点数据和下一阶段建议。"),
  item("a6", "Action", "准备交接清单", "p1", "Finished", "2026-12-10", "已完成交接。", true),
  item("r1", "Risk", "配送窗口偏紧", "p2", "At Risk", "2026-12-15", "核对备用线路的到货时间。", false, true),
  item("r2", "Risk", "高峰期运力不足", "p2", "At Risk", "2026-12-14", "已联系两家备选承运商。", true, true),
  item("r3", "Risk", "扫码设备覆盖不足", "p1", "At Risk", "2026-12-12", "核对现场设备数量。"),
  item("s1", "Support", "协调试点培训资源", "p1", "In Progress", "2026-12-18", "安排站点和运营团队联合培训。", false, true),
  item("s2", "Support", "补充数据复核人手", "p3", "Not Started", "2026-12-22", "确认抽样复核名单。", true),
  item("r4", "Risk", "托盘回收周期延长", "p6", "At Risk", "2026-12-14", "协调返程仓位。", false, true),
  item("s3", "Support", "申请包装测试资源", "p7", "In Progress", "2026-12-17", "测试排期已确认。", true, true),
  item("a7", "Action", "更新线路清单", "p8", "In Progress", "2026-12-19", "已收齐两条线路报价。"),
  item("s4", "Support", "对接渠道培训场地", "p9", "In Progress", "2026-12-18", "确认培训日期和参会人员。", false, true),
  item("r5", "Risk", "门店试点排期冲突", "p10", "Resolved", "2026-12-15", "已协调完成。", true, true),
];
