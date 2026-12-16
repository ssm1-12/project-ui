import { useId, useState } from "react";
import { DateTimePicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const startId = useId();
  const endId = useId();
  const [start, setStart] = useState("2026-12-16T09:30");
  const [end, setEnd] = useState("2026-12-16T11:00");
  const field = { display: "grid", gap: 8, minWidth: 0, fontWeight: 600 };

  return <div className="ui-kit" style={{
    display: "grid", width: 480, maxWidth: "100%", gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 215px), 1fr))",
  }}>
    <div style={field}>
      <label htmlFor={startId}>开始时间</label>
      <DateTimePicker id={startId} label="开始时间" value={start} onChange={setStart} max={end} />
    </div>
    <div style={field}>
      <label htmlFor={endId}>结束时间</label>
      <DateTimePicker id={endId} label="结束时间" value={end} onChange={setEnd} min={start} />
    </div>
  </div>;
}
