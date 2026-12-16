import type { Gate, GateCode, IntakeCampaign, ItemCode, ItemKind, PortfolioProject, ReviewItem } from "../src";

// Keep the same week in previews, including overdue, upcoming and unscheduled tasks.
export const today = "2026-12-16";
const december = (day: number) => "2026-12-" + String(day).padStart(2, "0");

function group(id: string, label: string, type: string, initiativeOwner: string, people: [string, string][]) {
  const owners = people.map(([id, label]) => ({ id, label, email: id + "@example.test" }));
  return { id, label, type, initiativeOwner, owners };
}

const tools = group("tools", "协作工具", "产品研发", "许安", [["chen.qing", "陈青"], ["lin.zhou", "林舟"]]);
const search = group("search", "搜索体验", "产品研发", "周玥", [["xia.he", "夏禾"], ["fang.yuan", "方源"]]);
const help = group("help", "帮助中心", "内容运营", "杨雪", [["li.qing", "李晴"], ["xu.yan", "许言"]]);
const community = group("community", "社区专栏", "内容运营", "罗宁", [["song.yu", "宋雨"], ["gu.bai", "顾白"]]);
const system = group("system", "界面规范", "设计协作", "张衡", [["shen.fan", "沈帆"], ["yu.he", "余禾"]]);
const research = group("research", "用户研究", "设计协作", "王洋", [["han.ning", "韩宁"], ["zhao.an", "赵安"]]);

const groups = [tools, search, help, community, system, research];
export const campaigns: IntakeCampaign[] = groups;
export const campaignTypes = Object.fromEntries(groups.map(({ id, type }) => [id, type]));

function stage(id: string, name: string, description: string, owner: string | undefined, code: GateCode, due?: number): Gate {
  const planEnd = due ? december(due) : undefined;
  return { id, name, description, owner, status: { code }, planEnd, delayedSince: code === "Delayed" ? planEnd : undefined };
}

function project(id: string, name: string, group: IntakeCampaign, owner: string, code: GateCode,
  updated: number | undefined, ...gates: Gate[]): PortfolioProject {
  return { id, name, owner, campaign: { id: group.id, label: group.label }, type: campaignTypes[group.id],
    isStrategy: true, status: { code }, lastActivity: updated ? december(updated) : undefined, gates };
}

export const projects = [
  project("share", "文档共享", tools, "陈青", "On Track", 16,
    { id: "release", name: "发布准备", owner: "陈青", status: { code: "On Track" }, children: [
      stage("test", "权限测试", "检查访客和成员的可见范围", "林舟", "On Track", 18),
      stage("guide", "操作指引", "补充链接分享示例", "陈青", "On Track", 23),
    ] }),
  project("comments", "多人批注", tools, "林舟", "Need Attention", 15,
    stage("sync", "同步验证", "核对断网重连后的批注顺序", "陈青", "Need Attention", 17),
    stage("notify", "消息提醒", "合并同一段落的连续提醒", "林舟", "On Track", 21)),
  project("history", "版本历史", tools, "陈青", "Completed", 8,
    stage("restore", "恢复验证", "比对历史版本和恢复结果", "林舟", "Completed", 8)),
  project("inbox", "消息中心", tools, "林舟", "On Track", 15,
    stage("read", "已读同步", "在不同设备间同步阅读进度", "林舟", "On Track", 23)),
  project("results", "站内搜索", search, "夏禾", "Delayed", 15,
    stage("rank", "结果排序", "优先展示标题完全匹配的文档", "方源", "Delayed", 11),
    stage("filter", "条件筛选", "按日期和作者筛选结果", "夏禾", "On Track", 22)),
  project("suggest", "搜索建议", search, "方源", "On Track", 9,
    stage("phrases", "词库整理", "合并相近的常用搜索词", "夏禾", "On Track", 24)),
  project("voice", "语音输入", search, "夏禾", "Pause", 14,
    stage("device", "设备适配", "等待新一批测试设备", undefined, "Pause")),
  project("saved", "常用筛选", search, "方源", "Not Started", undefined,
    stage("scope", "需求整理", "确定可保存的筛选条件", "方源", "Not Started")),

  project("intro", "新手教程", help, "李晴", "Need Attention", 16,
    stage("draft", "初稿校对", "核对教程中的菜单名称", "许言", "Need Attention", 18),
    stage("video", "视频录制", "演示从创建到分享的步骤", "李晴", "On Track", 21)),
  project("faq", "常见问题整理", help, "许言", "On Track", 15,
    stage("organize", "问题归类", "按使用场景合并相似问题", "许言", "On Track", 19)),
  project("glossary", "术语表更新", help, "李晴", "Completed", 7,
    stage("publish", "发布核对", "确认新词条可以被检索", "李晴", "Completed", 7)),
  project("interview", "创作者访谈", community, "宋雨", "Delayed", 15,
    { ...stage("edit", "访谈剪辑", "去除重复片段并添加字幕", "顾白", "Delayed", 14), viewed: true }),
  project("monthly", "社区月报", community, "顾白", "On Track", 16,
    stage("collect", "素材征集", "收集本月精选作品", "宋雨", "On Track", 20),
    stage("layout", "版面编排", "预留长图和引文位置", "顾白", "Not Started", 25)),

  project("contrast", "深色主题", system, "沈帆", "Delayed", 16,
    stage("colors", "对比度检查", "核对正文与背景的明暗差异", "余禾", "Delayed", 15)),
  project("icons", "图标库更新", system, "余禾", "On Track", 15,
    stage("draw", "图标绘制", "统一线宽与圆角", "沈帆", "On Track", 18),
    stage("export", "资源导出", "提供两种常用尺寸", "余禾", "On Track", 22)),
  project("type", "字号规范", system, "沈帆", "Completed", 9,
    stage("sample", "样张验收", "检查不同屏幕的阅读效果", "余禾", "Completed", 9)),
  project("nav", "导航可用性测试", research, "韩宁", "Need Attention", 15,
    stage("recruit", "招募体验者", "邀请新用户和长期用户", "赵安", "Need Attention", 17),
    stage("script", "脚本预演", "试跑文件查找任务", "韩宁", "On Track", 18)),
  project("feedback", "反馈标签整理", research, "赵安", "Need Attention", 13,
    stage("sort", "标签归类", "核对两轮访谈中有歧义的标签", "韩宁", "Need Attention", 23)),
];

type ItemOptions = Partial<Pick<ReviewItem, "viewed" | "escalated" | "dateChangeReason">>;

function item(id: string, projectId: string, gateId: string, kind: ItemKind, status: ItemCode,
  title: string, note: string, day?: number, flags: ItemOptions = {}): ReviewItem {
  const project = projects.find(row => row.id === projectId)!;
  const gate = project.gates.flatMap(row => row.children ?? [row]).find(row => row.id === gateId)!;
  return { id, projectId, gateId, project: project.name, gate: gate.name, kind, status, title, note,
    date: day ? december(day) : undefined, owner: kind === "Risk" ? undefined : gate.owner, viewed: false, ...flags };
}

export const reviewItems: ReviewItem[] = [
  item("guest", "share", "test", "Action", "Delayed", "验证访客权限", "检查访客能否编辑只读文档。", 14),
  item("offline", "comments", "sync", "Action", "In Progress", "复测离线批注", "恢复网络后比对两台设备的记录。", 16),
  item("weight", "results", "rank", "Action", "Delayed", "调整标题权重", "用常用搜索词对比前十条结果。", 11, { viewed: true }),
  item("link", "share", "test", "Action", "In Progress", "检查链接失效时间", "测试已过期的分享链接。", 18,
    { viewed: true, dateChangeReason: "增加跨时区测试" }),
  item("capture", "share", "guide", "Action", "Not Started", "录制分享操作", "演示如何撤回已发送的链接。", 22),
  item("fallback", "suggest", "phrases", "Action", "Not Started", "补充同义词", "先整理近期常见的空结果搜索。"),
  item("setup", "share", "test", "Action", "Finished", "准备测试账号", "已创建访客和成员账号。", 10, { viewed: true }),
  item("count", "inbox", "read", "Action", "Not Started", "核对未读数量", "在手机上读完消息后检查电脑端的计数。", 21),
  item("order", "comments", "sync", "Risk", "At Risk", "批注顺序偶尔错乱", "两人同时回复时可能出现顺序颠倒。", 15, { escalated: true }),
  item("repeat", "comments", "sync", "Risk", "At Risk", "断网后重复提交", "重新连接后会出现两条相同的批注。", 14, { escalated: true, viewed: true }),
  item("matches", "results", "rank", "Risk", "At Risk", "短词匹配不准确", "两个字的搜索词容易匹配无关文档。", 12),
  item("guest-test", "share", "test", "Support", "In Progress", "邀请访客参与测试", "请两位外部协作者试用只读链接。", 17, { escalated: true }),
  item("examples", "results", "rank", "Support", "Not Started", "补充搜索样本", "请编辑提供常用的标题和关键词。", 18, { viewed: true }),

  item("subtitle", "interview", "edit", "Action", "Delayed", "校对访谈字幕", "检查嘉宾姓名和作品名称。", 14),
  item("chapter", "intro", "draft", "Action", "In Progress", "更新第一章截图", "替换旧版菜单和按钮。", 18, { viewed: true }),
  item("quote", "monthly", "collect", "Action", "In Progress", "确认作者署名", "核对入选作品的署名方式。", 20),
  item("menu", "intro", "draft", "Risk", "At Risk", "教程与新版菜单不符", "部分读者无法找到分享入口。", 16, { escalated: true }),
  item("audio", "interview", "edit", "Risk", "At Risk", "部分录音有杂音", "请嘉宾确认能否补录最后一段。", 13, { escalated: true, viewed: true }),
  item("assets", "monthly", "collect", "Support", "In Progress", "征集作品原图", "请作者提供适合横版排版的原图。", 19, { escalated: true }),
  item("answer", "faq", "organize", "Support", "Not Started", "复核常见问题", "请客服检查是否遗漏高频问题。", 18, { viewed: true }),

  item("hint", "contrast", "colors", "Action", "Delayed", "调整提示文字颜色", "提高深色背景下的辨识度。", 15),
  item("schedule", "nav", "recruit", "Action", "In Progress", "确认测试时间", "给已报名的体验者发送时间表。", 17, { viewed: true }),
  item("light", "contrast", "colors", "Risk", "At Risk", "弱光下提示不清晰", "错误提示与普通说明难以区分。", 15, { escalated: true }),
  item("overlap", "feedback", "sort", "Risk", "At Risk", "标签范围重叠", "部分反馈同时归入导航和搜索，统计时可能重复。", 13, { viewed: true }),
  item("names", "icons", "draw", "Risk", "Resolved", "图标命名重复", "已合并两个相同的收藏图标。", 12, { viewed: true }),
  item("participants", "nav", "recruit", "Support", "In Progress", "邀请两位新用户", "补充首次使用文件夹功能的体验者。", 17, { escalated: true }),
  item("check", "icons", "export", "Support", "Not Started", "核对导出尺寸", "请开发同事确认工具栏所需尺寸。", 21, { escalated: true, viewed: true }),
];
