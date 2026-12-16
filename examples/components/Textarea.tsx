import { useId, useState } from "react";
import { Button, Textarea } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const counter = useId();
  const [note, setNote] = useState("建议在目录中增加按名称搜索。");
  const [saved, setSaved] = useState("");
  const limit = 120;
  return <div className="ui-kit" style={{ display: "grid", width: 420, maxWidth: "100%", gap: 10 }}>
    <label htmlFor={counter + "-note"}><b>评审意见</b></label>
    <Textarea id={counter + "-note"} rows={3} value={note} maxLength={limit} placeholder="填写修改建议"
      aria-describedby={counter} onChange={event => setNote(event.target.value)}
      style={{ minHeight: 100, resize: "vertical" }} />
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span id={counter} style={{ marginRight: "auto", color: "var(--ui-muted)" }}>
        {note.length} / {limit}
      </span>
      <Button type="button" variant="ghost" disabled={note === saved} onClick={() => setNote(saved)}>
        {saved ? "还原" : "清空"}
      </Button>
      <Button type="button" disabled={!note.trim() || note === saved} onClick={() => setSaved(note)}>
        {saved && saved === note ? "已保存" : "保存草稿"}
      </Button>
    </div>
  </div>;
}
