import { useId, useRef, useState, type FormEvent } from "react";
import type { IntakeCampaign, ProjectDraft } from "../domain/types";
import { PersonPicker } from "../patterns/PersonPicker";
import { SearchablePick } from "../patterns/SearchablePick";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { templateLabels, type TemplateOptions } from "./labels";

export interface IntakeProps extends TemplateOptions {
  campaigns: readonly IntakeCampaign[];
  initial?: Partial<ProjectDraft>;
  onSubmit: (draft: ProjectDraft) => Promise<void> | void;
}

const blank: ProjectDraft = { name: "", campaignId: "", ownerId: "", goal: "", planEnd: "" };

export function IntakeTemplate({ title = "新建表单", labels, campaigns, initial, onSubmit }: IntakeProps) {
  const names = templateLabels(labels);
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
    campaignId: campaign ? "" : "请选择" + names.group + "。",
    ownerId: !campaign || owner ? "" : "请选择" + names.owner + "。",
    name: draft.name.trim() ? "" : "请填写" + names.project + "名称。",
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
      setError(cause instanceof Error && cause.message ? cause.message : "提交失败，请重试。");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const mark = <em aria-hidden="true">*</em>;
  return <section className="pf-page" aria-label={title}>
    <form className="pf-intake" noValidate onSubmit={submit}>
      <div className="pf-page-head"><h2>{title}</h2><span className="pf-count">{mark} 为必填项</span></div>
      <fieldset disabled={pending}>
        <legend>{names.project}基本信息</legend>
        <div className="pf-intake-grid">
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-campaignId"}>{names.group} {mark}</label>
            <SearchablePick {...fieldProps("campaignId")} label={names.group} placeholder={"选择" + names.group}
              noMatchMessage={campaigns.length ? undefined : "暂无可选" + names.group}
              items={campaigns} value={campaign?.id || ""} onChange={id => update("campaignId", id)} disabled={pending} />
            {feedback("campaignId")}
          </div>
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-ownerId"}>{names.owner} {mark}</label>
            <PersonPicker {...fieldProps("ownerId")} label={names.owner} disabled={!campaign || pending}
              placeholder={campaign ? "选择" + names.owner : "请先选择" + names.group} people={campaign?.owners ?? []}
              value={owner?.id || ""} onChange={id => update("ownerId", id)} />
            {feedback("ownerId")}
          </div>
          <div className="pf-intake-field">
            <label htmlFor={prefix + "-name"}>{names.project}名称 {mark}</label>
            <Input {...fieldProps("name")} value={draft.name} placeholder={"输入" + names.project + "名称"} onChange={e => update("name", e.target.value)} />
            {feedback("name")}
          </div>
          {campaigns.some(c => c.initiativeOwner) && <label className="pf-intake-field">
            {names.groupOwner}<Input readOnly disabled value={campaign?.initiativeOwner || ""} />
          </label>}
          <label className="pf-intake-field">计划结束日期
            <Input type="date" name="planEnd" value={draft.planEnd} onChange={e => update("planEnd", e.target.value)} />
          </label>
          <label className="pf-intake-field pf-intake-goal">{names.project}目标
            <Textarea rows={1} value={draft.goal} placeholder="填写预期成果与衡量方式" onChange={e => update("goal", e.target.value)} />
          </label>
        </div>
      </fieldset>
      <div className="pf-form-actions">
        {error && <span className="pf-field-error" role="alert">{error}</span>}
        {saved && <span className="pf-form-success" role="status">「{draft.name.trim()}」已提交。</span>}
        <Button type="submit" disabled={pending || saved}>
          {pending ? "提交中…" : saved ? "已提交" : "提交"}
        </Button>
      </div>
    </form>
  </section>;
}
