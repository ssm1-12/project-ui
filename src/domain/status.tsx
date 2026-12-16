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
  Delay: "已逾期", Delayed: "已逾期", Pause: "已暂停", Completed: "已完成", Stopped: "已停止",
};

const workCodes = ["Not Started", "In Progress", "Finished", "Delayed"] as const;
export const itemCodes = {
  Action: workCodes, Support: workCodes, Risk: ["At Risk", "Resolved"],
} as const satisfies Record<ItemKind, readonly ItemCode[]>;

export const itemStatusLabels: Record<ItemCode, string> = {
  ...statusLabels, "Not Started": "待处理", "In Progress": "进行中", "In progress": "进行中",
  Finished: "已完成", "At Risk": "有风险", Resolved: "已解决",
};

const itemTone: Record<ItemCode, string> = {
  "Not Started": "stopped", "In Progress": "track", Finished: "complete", Delayed: "pause",
  "At Risk": "attention", Resolved: "complete", "In progress": "track", Delay: "pause",
  "On Track": "track", "Need Attention": "attention", Pause: "pause", Completed: "complete", Stopped: "stopped",
};

export function gateColor(status: GateState) {
  const code = normalizeGateCode(status.code);
  if (code !== "Delayed" && status.color) return status.color;
  return "var(--ui-light-" + gateTone[code] + ")";
}

export function StatusTag({ color, label, variant = "neutral" }: { color: string; label: string; variant?: "neutral" | "soft" }) {
  return <span className="pf-status" data-variant={variant}
    style={variant === "soft" ? {
      backgroundColor: "color-mix(in srgb, " + color + " 12%, var(--ui-surface))",
      color: "color-mix(in srgb, " + color + " 49%, var(--ui-ink-strong))",
    } : undefined}><i aria-hidden="true" style={{ backgroundColor: color }} />{label}</span>;
}

export function GateStatus({ status }: { status: GateState }) {
  return <StatusTag label={status.label || statusLabels[status.code]} color={gateColor(status)} />;
}

export function ItemStatus({ code, label }: { code: ItemCode; label?: string }) {
  return <StatusTag label={label || itemStatusLabels[code]} color={"var(--ui-item-" + itemTone[code] + ")"} />;
}
