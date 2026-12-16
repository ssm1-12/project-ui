import { useState } from "react";
import { Dialog } from "radix-ui";
import { Check, Circle, LockKeyhole } from "lucide-react";
import {
  CadenceTemplate, DashboardTemplate, GateStatus, IntakeTemplate, ItemStatus, LedgerTemplate, WorkspaceHeader,
  type Gate, type PortfolioProject, type ProjectDraft, type ReviewItem,
} from "../src";
import { campaigns, campaignTypes, projects as portfolio, reviewItems, today } from "./samples";
import { pages, workspaceNav, type TemplateId } from "./catalog";
import { Modal } from "./dialogs";

type Detail =
  | { kind: "project"; project: PortfolioProject }
  | { kind: "gate"; project: PortfolioProject; gate: Gate }
  | { kind: "item"; item: ReviewItem };

export function Demo({ id, miniature = false, navigate }: { id: TemplateId; miniature?: boolean; navigate?: (id: TemplateId) => void }) {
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
  return <div className="fusion-ui lab-demo">
    <WorkspaceHeader title="Fusion Tracker" subtitle="润滑油中国2030战略管理平台" sections={workspaceNav}
      account={{ name: "陈青", role: "Admin", email: "qing@example.test", businessLines: "B2B",
        accessScope: campaigns.map(c => c.label).join("、") }}
      current={id} onNavigate={(page) => navigate?.(page as TemplateId)} />
    {id === "dashboard" && <DashboardTemplate {...board} sector="B2B" campaignTypes={campaignTypes} onOpenProject={(project) => setDetail({ kind: "project", project })} />}
    {id === "ledger" && <LedgerTemplate {...board} />}
    {id === "cadence" && <CadenceTemplate {...board} />}
    {id === "intake" && <IntakeTemplate campaigns={campaigns}
      initial={miniature ? { campaignId: "supply", name: "仓配流程优化", ownerId: "a" } : undefined}
      onSubmit={(draft) => setSubmission(draft)} />}
    {submission && <div className="lab-draft"><Check size={15} /> 演示草稿已接收 · {campaigns.find((c) => c.id === submission.campaignId)?.label} / {submission.name}</div>}
    <Dialog.Root open={!!detail} onOpenChange={(open) => { if (!open) setDetail(undefined); }}>
      {detail && <Modal title={detail.kind === "item" ? detail.item.title : detail.kind === "gate" ? detail.gate.name : detail.project.name} close={() => setDetail(undefined)}>
        <div className="fusion-ui lab-detail">{detail.kind === "item" ? <>
          <ItemStatus code={detail.item.status} /><p>{detail.item.note}</p>
          <dl><dt>所属项目 / Gate</dt><dd>{detail.item.project} / {detail.item.gate}</dd>
            {detail.item.kind !== "Risk" && <><dt>负责人</dt><dd>{detail.item.owner}</dd></>}
            <dt>{detail.item.kind === "Risk" ? "创建日期" : "截止日期"}</dt><dd>{detail.item.date}</dd>
            {detail.item.dateChangeReason && <><dt>时间变更</dt><dd>{detail.item.dateChangeReason}</dd></>}</dl>
        </> : <>
          <GateStatus status={detail.kind === "gate" ? detail.gate.status : detail.project.status} />
          <dl><dt>核心战役</dt><dd>{detail.project.campaign.label}</dd><dt>负责人</dt>
            <dd>{detail.kind === "gate" ? detail.gate.owner : detail.project.owner}</dd>
            {detail.kind === "gate" ? <><dt>阶段说明</dt><dd>{detail.gate.description || "—"}</dd><dt>计划结束</dt><dd>{detail.gate.planEnd || "—"}</dd></> :
              <><dt>一级 Gate</dt><dd>{detail.project.gates.map((gate) => gate.name).join(" / ") || "—"}</dd></>}
          </dl>
        </>}</div>
      </Modal>}
    </Dialog.Root>
  </div>;
}

export function WindowBar({ id }: { id: TemplateId }) {
  return <div className="lab-window-bar" aria-hidden="true"><span><Circle /><Circle /><Circle /></span>
    <small><LockKeyhole size={10} /> Fusion Tracker / {pages[id].en}</small></div>;
}
