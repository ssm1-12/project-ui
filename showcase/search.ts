import { isSkillPage, skillId, skillKeywords } from "./skillCatalog";
import { componentIds, isTemplate, pageIds, pages, templateInfo, type PageId } from "./catalog";

const keywords: Partial<Record<PageId, string>> = {
  skills: "Codex 技能 GitHub Skill",
  "skills/project-demo": "project demo Codex 澄清",
  "skills/antigravity-codex": "协作开发 双 Agent 设计交接 编排 MCP",
  portfolio: "项目管理 大盘 板块矩阵 目标达成",
  studio: "品牌设计 吉祥物 实验室 配色 果屿",
  components: "UI 组件库",
  button: "操作 提交 重置", input: "搜索 邮箱", textarea: "文本域 字数", card: "容器",
  picker: "下拉 单选 多选 select", people: "用户 成员 负责人", cascader: "多级 联动 树状 目录",
  datetime: "日历 时分 时间段 范围 日期范围", transfer: "左右 选择 列配置", rate: "星级 打分 半星",
  status: "标签 徽标", metrics: "统计 数字 KPI", ring: "饼图 圆环 占比", table: "数据表格 排序",
  steps: "分步 向导 流程", choices: "分段 单选", tabs: "页签 选项卡", header: "菜单 账号",
  skeleton: "loading 加载中", empty: "无数据 无结果", alert: "警告 消息 通知", progress: "进度环 上传",
  carousel: "轮播 轮播图 幻灯片", collapse: "手风琴 展开 收起", gallery: "对话框 弹层 分页", item: "任务 待办",
  report: "分步表单 报表 向导 配置 列选择 表格 导出", guide: "安装 引入 使用 npm React", foundations: "颜色 配色 主题 经典黄红 圆角 间距 CSS 字体",
};

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

// Preserve catalog order for ties, but put an exact component name ahead of a use case.
export function searchPages(query: string, scope: "all" | "components" = "all") {
  const ids = scope === "components" ? componentIds : pageIds;
  const term = normalize(query);
  if (!term) return ids;
  const words = query.trim().split(/\s+/).map(normalize);
  const results: { id: PageId; rank: number }[] = [];
  for (const id of ids) {
    const { label, en, group } = pages[id];
    const fields = [label, en, id, isTemplate(id) ? templateInfo[id].api : ""].map(normalize);
    const summary = "summary" in pages[id] ? pages[id].summary : "";
    const title = normalize(en + label);
    const reverseTitle = normalize(label + en);
    const content = [title, reverseTitle, ...fields, normalize(group + summary), normalize(keywords[id] ?? "")];
    if (isSkillPage(id)) content.push(normalize(skillKeywords(skillId(id))));
    if (!words.every(word => content.some(field => field.includes(word)))) continue;
    const rank = fields.includes(term) || title === term || reverseTitle === term ? 0 : words.every(word => title.includes(word)) ? 1 : 2;
    results.push({ id, rank });
  }
  return results.sort((a, b) => a.rank - b.rank).map(result => result.id);
}
