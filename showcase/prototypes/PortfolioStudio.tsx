import { useRef, useState } from "react";
import { Dialog } from "radix-ui";
import {
  ArrowUpRight, Boxes, CalendarDays, ChartNoAxesCombined, CheckCheck, ChevronRight, CircleAlert,
  Clock3, Factory, Layers3, Monitor, PackageOpen, Store, Truck, Users, X,
} from "lucide-react";
import { MetricCards, Progress, StatusRing, StatusTag, WorkspaceHeader } from "../../src";
import "./portfolio-studio.css";

const views = [
  { id: "summary", label: "管理总览" },
  { id: "matrix", label: "板块矩阵" },
  { id: "list", label: "项目清单" },
];

const states = [
  { label: "按计划", color: "var(--ui-light-green)", tone: "positive", icon: ChartNoAxesCombined },
  { label: "需关注", color: "var(--ui-light-yellow)", tone: "attention", icon: CircleAlert },
  { label: "已延期", color: "var(--ui-light-red)", tone: "overdue", icon: Clock3 },
  { label: "已完成", color: "var(--ui-light-blue)", tone: "support", icon: CheckCheck },
] as const;
type Status = typeof states[number]["label"];

const sectors = [
  { name: "零售拓展", icon: Store, kind: "业务" },
  { name: "商品创新", icon: PackageOpen, kind: "业务" },
  { name: "会员运营", icon: Users, kind: "业务" },
  { name: "仓储物流", icon: Truck, kind: "支持" },
  { name: "生产交付", icon: Factory, kind: "支持" },
  { name: "数字服务", icon: Monitor, kind: "支持" },
] as const;
type Sector = typeof sectors[number]["name"];

function project(sector: Sector, group: string, title: string, owner: string, status: Status,
  done: number, target: number, note: string) {
  return { sector, group, title, owner, status, done, target, note };
}
type Project = ReturnType<typeof project>;

// A milestone belongs to one project. Aggregate the counts before taking a percentage.
const projects = [
  project("零售拓展", "新店筹备", "南桥体验店开业", "许然", "已延期", 4, 6, "消防复检时间晚于原定开业日，需与物业重新确认进场排期。"),
  project("零售拓展", "新店筹备", "北站快闪店", "唐禾", "按计划", 5, 6, "陈列已完成，周五安排开业前巡检。"),
  project("零售拓展", "新店筹备", "西岸商圈选址", "林夏", "已完成", 4, 4, "选址评估已通过，租赁资料已移交。"),
  project("零售拓展", "门店焕新", "湖滨店空间改造", "周序", "需关注", 3, 5, "陈列架到货可能推迟，需在安装前确认替代供应商。"),
  project("零售拓展", "门店焕新", "青禾店照明升级", "许然", "按计划", 3, 4, "已完成分区布线，准备夜间试灯。"),
  project("零售拓展", "渠道协同", "社区提货点扩容", "林夏", "已延期", 2, 5, "试点场地交付延后，等待合作方确认临时提货点。"),
  project("零售拓展", "渠道协同", "到店自提试点", "童乐", "已完成", 4, 4, "取货提醒和门店核销流程已完成验收。"),
  project("零售拓展", "渠道协同", "全渠道库存共享", "唐禾", "按计划", 6, 7, "完成首轮库存核对，准备扩大覆盖范围。"),
  project("商品创新", "新品研发", "轻量系列试产", "宋歆", "按计划", 4, 7, "样品已确认，下一步跟进小批量试产。"),
  project("商品创新", "新品研发", "春季系列打样", "顾晨", "需关注", 3, 6, "两款材料待确认，需补齐色板。"),
  project("商品创新", "包装设计", "便携装改版", "温珂", "已完成", 5, 5, "包装已通过跌落测试，印制文件已归档。"),
  project("商品创新", "包装设计", "礼盒包装升级", "温珂", "按计划", 3, 4, "已提交终样，等待签样。"),
  project("会员运营", "拉新转化", "新会员欢迎礼", "叶青", "已完成", 4, 4, "权益配置与领取流程已上线。"),
  project("会员运营", "权益升级", "积分兑换改版", "徐朗", "已延期", 2, 4, "合作商户尚未确认结算规则，需安排联合评审。"),
  project("会员运营", "权益升级", "生日月活动", "叶青", "按计划", 4, 5, "已完成试投放，下一步扩大人群。"),
  project("仓储物流", "分仓调度", "跨仓调拨优化", "姜南", "按计划", 6, 8, "两仓已联通，准备高峰时段演练。"),
  project("仓储物流", "配送提效", "夜间配送试跑", "程诺", "需关注", 3, 6, "试点区域缺少夜班人员，需补充轮岗安排。"),
  project("仓储物流", "配送提效", "干线线路调整", "程诺", "已完成", 6, 6, "新线路已投用，运输时效达标。"),
  project("生产交付", "产线升级", "柔性工位改造", "沈蓝", "按计划", 4, 5, "调试完成，准备班组培训。"),
  project("生产交付", "质量提升", "成品抽检规范", "何晖", "已完成", 5, 5, "抽检标准已下发，首轮抽检记录已归档。"),
  project("生产交付", "质量提升", "来料检验优化", "何晖", "按计划", 2, 3, "已确定抽样比例，下一步核对追溯记录。"),
  project("数字服务", "协同工具", "工单分派升级", "周序", "需关注", 4, 7, "跨区转派的处理时限待确认，需补充试运行规则。"),
  project("数字服务", "数据服务", "经营日报自动化", "沈蓝", "按计划", 3, 5, "周末数据已补齐，准备与人工报表核对。"),
  project("数字服务", "数据服务", "指标目录上线", "周序", "已完成", 3, 3, "核心指标已完成核对，目录已开放查询。"),
];

function tally(rows: Project[]) {
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const target = rows.reduce((sum, row) => sum + row.target, 0);
  const parts = states.map(state => ({
    ...state, id: state.label, count: rows.filter(row => row.status === state.label).length,
  }));
  return { done, target, percent: target ? Math.round(100 * done / target) : 0, parts };
}

function GroupBoard({ sector, rows, drill }: {
  sector: Sector; rows: Project[]; drill: (group: string) => void;
}) {
  const groups = [...new Set(rows.map(row => row.group))].map(name => {
    const subset = rows.filter(row => row.group === name);
    return { name, count: subset.length, ...tally(subset) };
  });
  return <section className="port-panel port-groups">
    <h3>{sector}<small>{groups.length} 个项目组 · {rows.length} 个项目</small></h3>
    <div className="port-targets">
      <h4>里程碑达成</h4>
      <div className="port-target-row"><span>项目组</span><span>完成</span><span>目标</span><span>达成率</span></div>
      {groups.map(group => <button type="button" key={group.name} className="port-target-row"
        onClick={() => drill(group.name)} aria-label={group.name + "，已完成 " + group.done + " 项，目标 " + group.target + " 项，查看项目"}>
        <b>{group.name}</b><span>{group.done}</span><span>{group.target}</span>
        <strong><i aria-hidden><i style={{ width: group.percent + "%" }} /></i>{group.percent}%</strong>
      </button>)}
    </div>
    {groups.map(group => <button type="button" className="port-group" key={group.name} onClick={() => drill(group.name)}>
      <span><b>{group.name}</b><small>{group.count} 个项目</small><ChevronRight size={15} /></span>
      <span className="port-stack">
        {group.parts.filter(p => p.count).map(p => <i key={p.id} style={{ background: p.color, flex: p.count }} />)}
      </span>
      <span className="port-key">{group.parts.filter(p => p.count).map(p =>
        <span key={p.id}><i style={{ background: p.color }} />{p.label} <b>{p.count}</b></span>,
      )}</span>
    </button>)}
  </section>;
}

function ProjectRow({ row, compact = false }: { row: Project; compact?: boolean }) {
  const state = states.find(part => part.label === row.status)!;
  const tag = <StatusTag color={state.color} label={row.status} variant="soft" />;
  return <Dialog.Root>
    <Dialog.Trigger asChild>
      <button type="button" className="port-project" data-compact={compact}>
        <span><small>{compact ? row.group : row.sector + " / " + row.group} · {row.owner}</small><b>{row.title}</b></span>
        {!compact && <span className="port-count">里程碑 {row.done} / {row.target}</span>}
        {tag}<ChevronRight size={15} />
      </button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="port-shade" />
      <Dialog.Content className="ui-kit port-detail">
        <Dialog.Close aria-label="关闭项目明细"><X size={18} /></Dialog.Close>
        <p>{row.sector} / {row.group}</p>
        <Dialog.Title>{row.title}</Dialog.Title>
        <div>{tag}<span>负责人　{row.owner}</span></div>
        <Progress label={"里程碑　" + row.done + " / " + row.target} value={row.done} max={row.target} />
        <h3>项目进展</h3>
        <Dialog.Description>{row.note}</Dialog.Description>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

type Drill = (sector: Sector | undefined, status?: Status, group?: string) => void;

function Matrix({ drill, select }: { drill: Drill; select: (sector: Sector) => void }) {
  return <section className="port-panel">
    <h3>板块矩阵<small>全部 {sectors.length} 个板块</small></h3>
    <div className="port-matrix">
      <div><b>业务板块</b><b>项目数</b>{states.map(s => <b key={s.label}>{s.label}</b>)}<b>里程碑达成</b></div>
      {sectors.map(({ name, icon: Icon }) => {
        const rows = projects.filter(row => row.sector === name);
        const { parts, percent } = tally(rows);
        return <div key={name}>
          <button type="button" onClick={() => select(name)} aria-label={"查看" + name + "总览"}>
            <Icon size={16} />{name}<ChevronRight size={14} />
          </button>
          <button type="button" onClick={() => drill(name)} aria-label={name + "，全部 " + rows.length + " 个项目"}>
            <small>项目数</small>{rows.length}
          </button>
          {parts.map(p => <button type="button" key={p.label} disabled={!p.count}
            aria-label={name + "，" + p.label + " " + p.count + " 个项目"} onClick={() => drill(name, p.label)}
            style={p.count ? { background: "color-mix(in srgb, " + p.color + " 14%, white)" } : undefined}>
            <small>{p.label}</small>{p.count}
          </button>)}
          <strong>{percent}%</strong>
        </div>;
      })}
    </div>
  </section>;
}

export function PortfolioStudio() {
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState("summary");
  const [sector, setSector] = useState<Sector | undefined>(sectors[0].name);
  const [status, setStatus] = useState<Status>();
  const [group, setGroup] = useState("");
  const current = sector ?? sectors[0].name;
  const scope = view === "matrix" ? undefined : view === "summary" ? current : sector;
  const rows = scope ? projects.filter(row => row.sector === scope) : projects;
  const groupRows = group ? rows.filter(row => row.group === group) : rows;
  const { parts } = tally(groupRows);
  const issues = rows.filter(row => row.status === "已延期" || row.status === "需关注");
  const matches = status ? groupRows.filter(row => row.status === status) : groupRows;
  const groups = [...new Set(rows.map(row => row.group))];

  function navigate(next: string) {
    if (next === view) return;
    setView(next);
    setStatus(undefined);
    setGroup("");
    if (next === "list") setSector(scope);
    if (next === "summary") setSector(current);
    frame.current?.focus({ preventScroll: true });
    if (frame.current && frame.current.getBoundingClientRect().top < 0) frame.current.scrollIntoView({ block: "start" });
  }
  const drill: Drill = (name, filter, selection = "") => {
    navigate("list");
    setSector(name);
    setStatus(filter);
    setGroup(selection);
  };

  return <div className="ui-kit port-studio" ref={frame} tabIndex={-1} role="region" aria-label="项目组合看板">
    <WorkspaceHeader title="项目组合看板" mark={<Layers3 />} sections={views} current={view} onNavigate={navigate}
      end={<><CalendarDays size={15} />2026 年第 4 季度</>} />
    <div className="port-body">
      <MetricCards label={(group || scope || "所有板块") + "项目统计"} cards={[
        { id: "all", label: (group || scope || "全部板块") + "项目", icon: <Boxes />, count: groupRows.length,
          selected: view === "list" && !status, onClick: () => drill(scope, undefined, group) },
        ...parts.map(p => ({
          id: p.id, label: p.label, icon: <p.icon />, count: p.count, tone: p.tone,
          selected: view === "list" && p.label === status, onClick: () => drill(scope, p.label, group),
        })),
      ]} />
      {view === "summary" && <div className="port-overview">
        <div className="port-panel port-sectors" role="group" aria-label="切换板块">
          {["业务", "支持"].map(kind => <div key={kind}>
            <h3>{kind}板块</h3>
            {sectors.filter(s => s.kind === kind).map(({ name, icon: Icon }) =>
              <button type="button" key={name} aria-pressed={current === name} onClick={() => setSector(name)}>
                <Icon size={16} />{name}<small>{projects.filter(row => row.sector === name).length}</small>
              </button>)}
          </div>)}
        </div>
        <GroupBoard rows={rows} sector={current} drill={name => drill(current, undefined, name)} />
        <div className="port-aside">
          <section className="port-panel">
            <h3>项目状态分布</h3>
            <StatusRing parts={parts} unit="个项目" />
          </section>
          <section className="port-panel">
            <h3>优先跟进<small>{issues.length} 个项目</small></h3>
            {issues.map(row => <ProjectRow key={row.title} row={row} compact />)}
            {!issues.length && <p className="port-note">暂无需跟进的项目</p>}
          </section>
        </div>
      </div>}
      {view === "matrix" && <Matrix drill={drill} select={name => { navigate("summary"); setSector(name); }} />}
      {view === "list" && <section className="port-panel">
        <div className="port-filters">
          <h3>项目清单<small role="status">{matches.length} 个项目</small></h3>
          <select aria-label="板块" value={sector ?? ""} onChange={e => drill(sectors.find(s => s.name === e.target.value)?.name)}>
            <option value="">全部板块</option>
            {sectors.map(s => <option key={s.name}>{s.name}</option>)}
          </select>
          <select aria-label="项目组" value={group} onChange={e => setGroup(e.target.value)}>
            <option value="">全部项目组</option>
            {groups.map(name => <option key={name}>{name}</option>)}
          </select>
        </div>
        {matches.map(row => <ProjectRow key={row.title} row={row} />)}
        {!matches.length && <p className="port-note">没有符合条件的项目</p>}
        {(sector || status || group) && <button type="button" className="port-clear" onClick={() => drill(undefined)}>
          查看全部板块项目 <ArrowUpRight size={14} />
        </button>}
      </section>}
    </div>
  </div>;
}
