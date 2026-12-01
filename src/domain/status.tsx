import type { GateCode, GateState, ItemCode } from "./types";

export const gateCodes: readonly GateCode[] = [
  "Not Started", "On Track", "Need Attention", "Delay", "Pause", "Completed", "Stopped",
];
const gateTone: Record<GateCode, string> = {
  "Not Started": "gray", "On Track": "green", "Need Attention": "yellow",
  Delay: "red", Pause: "gray", Completed: "blue", Stopped: "gray",
};
const itemTone: Record<ItemCode, string> = {
  "On Track": "track", "Need Attention": "attention", Pause: "pause", Completed: "complete", Stopped: "stopped",
};
export const statusLabels: Record<GateCode, string> = {
  "Not Started": "未开始", "On Track": "按计划", "Need Attention": "需关注",
  Delay: "超期", Pause: "暂停", Completed: "已完成", Stopped: "已停止",
};

export function gateColor(status: GateState) {
  if (status.code === "Delay") return "var(--fusion-light-red)";
  return status.color || "var(--fusion-light-" + gateTone[status.code] + ")";
}

function StatusPill({ color, label }: { color: string; label: string }) {
  return <span className="pf-status"><i aria-hidden="true" style={{ backgroundColor: color }} />{label}</span>;
}

export function GateStatus({ status }: { status: GateState }) {
  return <StatusPill label={status.label || statusLabels[status.code]} color={gateColor(status)} />;
}

export function ItemStatus({ code }: { code: ItemCode }) {
  return <StatusPill label={statusLabels[code]} color={"var(--fusion-item-" + itemTone[code] + ")"} />;
}
