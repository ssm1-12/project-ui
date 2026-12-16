import { useState } from "react";
import { Dialog } from "radix-ui";
import { Check, PanelsTopLeft } from "lucide-react";
import {
  TaskBoardTemplate, DashboardTemplate, GateStatus, IntakeTemplate, ItemStatus, LedgerTemplate, WorkspaceHeader,
  type Gate, type PortfolioProject, type ProjectDraft, type ReviewItem,
} from "../src";
import { campaigns, campaignTypes, projects as portfolio, reviewItems, today } from "./samples";
import { workspaceNav, type TemplateId } from "./catalog";
import { Modal } from "./dialogs";

type Detail =
  | { kind: "project"; project: PortfolioProject }
  | { kind: "gate"; project: PortfolioProject; gate: Gate }
  | { kind: "item"; item: ReviewItem };

export default function Demo({ id, miniature = false, navigate }: { id: TemplateId; miniature?: boolean; navigate?: (id: TemplateId) => void }) {
  const [projects, setProjects] = useState(portfolio);
  const [items, setItems] = useState(reviewItems);
  const [detail, setDetail] = useState<Detail>();
  const [submission, setSubmission] = useState<ProjectDraft>();
  function openItem(item: ReviewItem) {
    setDetail({ kind: "item", item });
    setItems((rows) => rows.map((row) => row.id === item.id && row.gateId === item.gateId && row.projectId === item.projectId ? { ...row, viewed: true } : row));
  }
  function openGate(project: PortfolioProject, gate: Gate) {
    setDetail({ kind: "gate", project, gate });
    if (id !== "dashboard") return;
    const mark = (current: Gate): Gate => current.id === gate.id
      ? { ...current, viewed: true } : { ...current, children: current.children?.map(mark) };
    setProjects(rows => rows.map(row => row.id === project.id ? { ...row, gates: row.gates.map(mark) } : row));
  }
  const board = { projects, items, today, onOpenItem: openItem, onOpenGate: openGate };
  return <div className="ui-kit lab-demo">
    <WorkspaceHeader title="工作台" mark={<PanelsTopLeft aria-hidden />} sections={workspaceNav} account={{ name: "陈青" }}
      current={id} onNavigate={(page) => navigate?.(page as TemplateId)} />
    {id === "dashboard" && <DashboardTemplate {...board} campaignTypes={campaignTypes}
      onOpenProject={(project) => setDetail({ kind: "project", project })} />}
    {id === "ledger" && <LedgerTemplate {...board} />}
    {id === "cadence" && <TaskBoardTemplate {...board} />}
    {id === "intake" && <IntakeTemplate campaigns={campaigns}
      initial={miniature ? { campaignId: "tools", name: "文档收藏", ownerId: "chen.qing",
        planEnd: "2026-12-25", goal: "让成员在首页快速找到常用文档。" } : undefined}
      onSubmit={setSubmission} />}
    {submission && <div className="lab-draft"><Check size={15} aria-hidden /> 上次提交的示例 · {campaigns.find((c) => c.id === submission.campaignId)?.label} / {submission.name}</div>}
    <Dialog.Root open={!!detail} onOpenChange={(open) => { if (!open) setDetail(undefined); }}>
      {detail && <Modal title={detail.kind === "item" ? detail.item.title : detail.kind === "gate" ? detail.gate.name : detail.project.name} close={() => setDetail(undefined)}>
        <div className="ui-kit lab-detail">{detail.kind === "item" ? <>
          <ItemStatus code={detail.item.status} label={detail.item.statusLabel} />
          {detail.item.note && <p>{detail.item.note}</p>}
          <dl><dt>项目 / 阶段</dt><dd>{detail.item.project} / {detail.item.gate}</dd>
            {detail.item.kind !== "Risk" && <><dt>负责人</dt><dd>{detail.item.owner || "未分配"}</dd></>}
            <dt>{detail.item.dateLabel || (detail.item.kind === "Risk" ? "创建日期" : "截止日期")}</dt><dd>{detail.item.date || "—"}</dd>
            {detail.item.dateChangeReason && <><dt>时间变更</dt><dd>{detail.item.dateChangeReason}</dd></>}</dl>
        </> : <>
          <GateStatus status={detail.kind === "gate" ? detail.gate.status : detail.project.status} />
          <dl><dt>分组</dt><dd>{detail.project.campaign.label}</dd>
            {detail.kind === "gate" && <><dt>所属项目</dt><dd>{detail.project.name}</dd></>}
            <dt>负责人</dt><dd>{detail.project.owner || "未分配"}</dd>
            {detail.kind === "gate" ? <>
              <dt>阶段负责人</dt><dd>{detail.gate.owner || "未分配"}</dd>
              {detail.gate.children?.length ? <><dt>子阶段</dt><dd>{detail.gate.children.map(g => g.name).join("、")}</dd></>
                : <><dt>阶段说明</dt><dd>{detail.gate.description || "—"}</dd><dt>计划结束</dt><dd>{detail.gate.planEnd || "—"}</dd></>}
            </> : <>
              <dt>项目阶段</dt><dd>{detail.project.gates.map(gate => gate.name).join("、") || "—"}</dd>
              <dt>最近更新</dt><dd>{detail.project.lastActivity || "—"}</dd>
            </>}
          </dl>
        </>}</div>
      </Modal>}
    </Dialog.Root>
  </div>;
}
