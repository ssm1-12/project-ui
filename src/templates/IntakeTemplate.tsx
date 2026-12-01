import { useId, useRef, useState, type FormEvent } from "react";
import { ClipboardList, FolderOpen } from "lucide-react";
import type { IntakeCampaign, ProjectDraft } from "../domain/types";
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
    name: draft.name.trim() ? "" : "请填写子项目名称。",
    ownerId: owner ? "" : "请选择该战役的子项目负责人。",
  };
  type RequiredKey = keyof typeof messages;
  function update(key: keyof ProjectDraft, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value, ...(key === "campaignId" ? { ownerId: "" } : {}) }));
    setSaved(false);
    setError("");
  }
  function fieldProps(key: RequiredKey) {
    return { name: key, required: true, "aria-invalid": attempted && !!messages[key],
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

  return <section className="pf-page" aria-label="项目建档">
    <div className="pf-page-head"><h2>项目建档</h2><span className="pf-count">* 为必填项</span></div>
    <form className="pf-intake" noValidate onSubmit={submit}>
      <fieldset disabled={pending}>
        <legend><FolderOpen size={17} aria-hidden="true" />项目归属</legend>
        <div className="pf-fields">
          <label>核心战役 *<select {...fieldProps("campaignId")} value={campaign?.id || ""} onChange={(e) => update("campaignId", e.target.value)}>
            <option value="">选择战役</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>{feedback("campaignId")}</label>
          <label>子项目名称 *<Input {...fieldProps("name")} value={draft.name} placeholder="输入子项目名称" onChange={(e) => update("name", e.target.value)} />{feedback("name")}</label>
          <label>子项目负责人 *<select {...fieldProps("ownerId")} disabled={!campaign} value={owner?.id || ""} onChange={(e) => update("ownerId", e.target.value)}>
            <option value="">{campaign ? "选择负责人" : "请先选择核心战役"}</option>{campaign?.owners.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>{feedback("ownerId")}</label>
          <label>计划结束日期<Input type="date" name="planEnd" value={draft.planEnd} onChange={(e) => update("planEnd", e.target.value)} /></label>
        </div>
      </fieldset>
      <fieldset disabled={pending}><legend><ClipboardList size={17} aria-hidden="true" />项目目标</legend>
        <label>预期成果<Textarea value={draft.goal} placeholder="填写预期成果与衡量方式" onChange={(e) => update("goal", e.target.value)} /></label>
      </fieldset>
      <div className="pf-form-actions">
        {error && <span className="pf-field-error" role="alert">{error}</span>}
        {saved && <span className="pf-form-success" role="status">「{draft.name.trim()}」已提交。</span>}
        <Button type="submit" variant="workspace-primary" disabled={pending || saved}>{pending ? "提交中…" : saved ? "已提交" : "提交项目"}</Button>
      </div>
    </form>
  </section>;
}
