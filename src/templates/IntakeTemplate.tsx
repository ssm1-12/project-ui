import { useId, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import type { IntakeCampaign, ProjectDraft } from "../domain/types";
import { PersonPicker } from "../patterns/PersonPicker";
import { SearchablePick } from "../patterns/SearchablePick";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

export interface IntakeProps {
  campaigns: readonly IntakeCampaign[];
  initial?: Partial<ProjectDraft>;
  onSubmit: (draft: ProjectDraft) => Promise<void> | void;
}

const blank: ProjectDraft = { name: "", campaignId: "", ownerId: "", goal: "", planEnd: "" };

export function IntakeTemplate({ campaigns, initial, onSubmit }: IntakeProps) {
  const prefix = useId();
  const [draft, setDraft] = useState<ProjectDraft>(() => ({ ...blank, ...initial }));
  const [attempted, setAttempted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const submitting = useRef(false);
  const campaign = campaigns.find((c) => c.id === draft.campaignId);
  const owner = campaign?.owners.find((p) => p.id === draft.ownerId);
  const messages = {
    campaignId: campaign ? "" : "请选择核心战役。",
    ownerId: owner ? "" : "请选择该战役的子项目负责人。",
    name: draft.name.trim() ? "" : "请填写子项目名称。",
  };
  type RequiredKey = keyof typeof messages;
  function update(key: keyof ProjectDraft, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value, ...(key === "campaignId" ? { ownerId: "" } : {}) }));
    setSaved(false);
    setError("");
  }
  function fieldProps(key: RequiredKey) {
    return { id: prefix + "-" + key, name: key, required: true, "aria-invalid": attempted && !!messages[key],
      "aria-describedby": attempted && messages[key] ? prefix + key : undefined };
  }
  function feedback(key: RequiredKey) {
    return attempted && messages[key] ? <small className="pf-field-error" id={prefix + key}>{messages[key]}</small> : null;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || saved) return;
    setAttempted(true);
    const first = (Object.keys(messages) as RequiredKey[]).find((key) => messages[key]);
    if (first) {
      const field = event.currentTarget.elements.namedItem(first);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    if (!event.currentTarget.reportValidity()) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      await onSubmit({ ...draft, name: draft.name.trim(), goal: draft.goal.trim() });
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "提交失败，请重试。");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const mark = <em aria-hidden="true">*</em>;
  return <section className="pf-page" aria-label="项目建档">
    <form className="pf-intake" noValidate onSubmit={submit}>
      <div className="pf-page-head"><h2>项目建档</h2><span className="pf-count">{mark} 为必填项</span></div>
      <fieldset disabled={pending}>
        <legend>项目基本信息</legend>
        <div className="pf-intake-grid">
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-campaignId"}>核心战役 {mark}</label>
            <SearchablePick {...fieldProps("campaignId")} label="核心战役" placeholder="选择战役"
              items={campaigns} value={campaign?.id || ""} onChange={id => update("campaignId", id)} disabled={pending} />
            {feedback("campaignId")}
          </div>
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-ownerId"}>Sub-project Owner {mark}</label>
            <PersonPicker {...fieldProps("ownerId")} label="Sub-project Owner" disabled={!campaign || pending}
              placeholder={campaign ? "选择负责人" : "请先选择核心战役"} people={campaign?.owners ?? []}
              value={owner?.id || ""} onChange={id => update("ownerId", id)} />
            {feedback("ownerId")}
          </div>
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-name"}>子项目名称 {mark}</label>
            <Input {...fieldProps("name")} value={draft.name} placeholder="输入子项目名称" onChange={e => update("name", e.target.value)} />
            {feedback("name")}
          </div>
          {campaigns.some(c => c.initiativeOwner) && <label className="pf-intake-field">
            Initiative Owner<Input readOnly disabled value={campaign?.initiativeOwner || ""} />
          </label>}
          <label className="pf-intake-field">计划结束日期
            <Input type="date" name="planEnd" value={draft.planEnd} onChange={e => update("planEnd", e.target.value)} />
          </label>
          <label className="pf-intake-field pf-intake-goal">项目目标
            <Textarea rows={1} value={draft.goal} placeholder="填写预期成果与衡量方式" onChange={e => update("goal", e.target.value)} />
          </label>
        </div>
      </fieldset>
      <div className="pf-form-actions">
        {error && <span className="pf-field-error" role="alert">{error}</span>}
        {saved && <span className="pf-form-success" role="status">「{draft.name.trim()}」已提交。</span>}
        <Button type="submit" variant="red" disabled={pending || saved}>
          {!pending && !saved && <Plus size={16} aria-hidden />}{pending ? "提交中…" : saved ? "已提交" : "提交项目"}
        </Button>
      </div>
    </form>
  </section>;
}
