import type { SkillId } from "./skillCatalog";
import brief from "../skills/ai-summary-toolkit/examples/brief.json";
import plan from "../skills/shell-promo/examples/storyboard.json";

// Reuse the material shipped in the two toolkits for their previews.
const conflict = brief.items.find(item => item.kind === "conflict");
const action = brief.items.find(item => item.kind === "action");
const time = (seconds: number) => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");

function captions() {
  let elapsed = 0;
  return plan.shots.map(shot => {
    const term = time(elapsed);
    elapsed += shot.seconds;
    return { term, value: shot.caption };
  });
}

const samples = {
  "databricks-sp-migration": {
    title: "只更新已匹配的记录",
    rows: [
      { term: "源过程", value: "库存表已有甲、乙，本批传入甲、丙，只更新已存在的商品。" },
      { term: "转写", value: "MERGE 只保留匹配更新分支，不新增未匹配行。" },
      { term: "复核", value: "甲更新，乙不变，丙不写入。同一商品出现多条来源时需核对取舍规则。" },
    ],
  },
  "ai-summary-toolkit": {
    title: brief.title,
    rows: [
      ...(conflict?.evidence ?? []).map(ref => ({
        term: brief.sources.find(s => s.id === ref.source)?.locator ?? ref.source, value: ref.quote,
      })),
      { term: "待核实", value: conflict?.text ?? "暂无冲突" },
      { term: "下一步", value: [action?.owner, action?.due, action?.text].filter(Boolean).join(" · ") || "待确认" },
    ],
  },
  "rapid-app-engineering": {
    title: "任务管理系统 · 从搭建到审查",
    rows: [
      { term: "init", value: "用 FastAPI 和 React 搭建项目，新建一条任务，刷新列表后仍能看到它。" },
      { term: "develop", value: "增加负责人筛选和分页，核对查询结果、翻页和空列表。" },
      { term: "deploy", value: "按实际服务编写 Compose 配置，准备预检、更新和回滚步骤。" },
      { term: "audit", value: "只读核查任务权限、接口契约和迁移风险，按优先级列出证据。" },
    ],
  },
  "shell-promo": {
    title: plan.title,
    rows: captions(),
  },
};

export function hasSample(id: SkillId): id is keyof typeof samples {
  return Object.hasOwn(samples, id);
}

export function SkillSample({ id, hidden }: { id: keyof typeof samples; hidden?: boolean }) {
  const { title, rows } = samples[id];
  return <section id={"example-" + id} className="sk-sample" hidden={hidden}>
    <h3>{title}</h3>
    <dl>{rows.map(({ term, value }) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
  </section>;
}
