import type { GateCode, GateState, ItemCode, ItemKind } from "./types";

export const gateCodes: readonly GateCode[] = [
  "Not Started", "On Track", "Need Attention", "Delayed", "Pause", "Stopped", "Completed",
];
export function normalizeGateCode(code: GateCode) {
  return code === "Delay" ? "Delayed" : code;
}

const gateTone = {
  "Not Started": "gray", "On Track": "green", "Need Attention": "yellow",
  Delayed: "red", Pause: "gray", Completed: "blue", Stopped: "gray",
};
export const statusLabels: Record<GateCode, string> = {
  "Not Started": "未开始", "On Track": "按计划", "Need Attention": "需关注",
  Delay: "Delayed", Delayed: "Delayed", Pause: "暂停", Completed: "已完成", Stopped: "已停止",
};

const workCodes = ["Not Started", "In Progress", "Finished", "Delayed"] as const;
export const itemCodes = {
  Action: workCodes, Support: workCodes, Risk: ["At Risk", "Resolved"],
} as const satisfies Record<ItemKind, readonly ItemCode[]>;

const itemTone: Record<ItemCode, string> = {
  "Not Started": "stopped", "In Progress": "track", Finished: "complete", Delayed: "pause",
  "At Risk": "attention", Resolved: "complete", "In progress": "track", Delay: "pause",
  "On Track": "track", "Need Attention": "attention", Pause: "pause", Completed: "complete", Stopped: "stopped",
};

export function gateColor(status: GateState) {
  const code = normalizeGateCode(status.code);
  if (code !== "Delayed" && status.color) return status.color;
  return "var(--fusion-light-" + gateTone[code] + ")";
}

function StatusPill({ color, label }: { color: string; label: string }) {
  return <span className="pf-status"><i aria-hidden="true" style={{ backgroundColor: color }} />{label}</span>;
}

export function GateStatus({ status }: { status: GateState }) {
  return <StatusPill label={status.label || statusLabels[status.code]} color={gateColor(status)} />;
}

export function ItemStatus({ code }: { code: ItemCode }) {
  const label = code === "Delay" ? "Delayed" : code === "In progress" ? "In Progress" : code;
  return <StatusPill label={label} color={"var(--fusion-item-" + itemTone[code] + ")"} />;
}
