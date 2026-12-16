import { useState } from "react";
import { Textarea } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [note, setNote] = useState("");
  return <div className="ui-kit" style={{ width: 360, maxWidth: "100%" }}>
    <Textarea aria-label="备注" rows={3} value={note} maxLength={120}
      placeholder="填写备注" onChange={event => setNote(event.target.value)} />
    <div style={{ marginTop: 6, textAlign: "right" }}>{note.length} / 120</div>
  </div>;
}
