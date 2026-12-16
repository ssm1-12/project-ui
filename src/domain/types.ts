/** Delay is accepted as a legacy spelling. New data should use Delayed. */
export type GateCode = "Not Started" | "On Track" | "Need Attention" | "Delayed" | "Pause" | "Completed" | "Stopped" | "Delay";
export type WorkItemCode = "Not Started" | "In Progress" | "Finished" | "Delayed";
export type RiskCode = "At Risk" | "Resolved";
export type ItemCode = WorkItemCode | RiskCode | "In progress" | "On Track" | "Need Attention" | "Pause" | "Completed" | "Stopped" | "Delay";
export type ItemKind = "Action" | "Risk" | "Support";

export interface Option {
  id: string;
  label: string;
  email?: string;
}

/** The caller supplies the effective status and any configured display overrides. */
export interface GateState {
  code: GateCode;
  label?: string;
  color?: string;
}

export interface Gate {
  id: string;
  name: string;
  description?: string;
  owner?: string;
  planStart?: string;
  planEnd?: string;
  /** Confirmed start/end deadline missed by this leaf. Never inferred from a status alone. */
  delayedSince?: string;
  viewed?: boolean;
  status: GateState;
  children?: readonly Gate[];
}

export interface PortfolioProject {
  id: string;
  name: string;
  campaign: Option;
  type?: string;
  /** Set false to exclude a project from the dashboard. Strict scopes require true. */
  isStrategy?: boolean;
  owner: string;
  status: GateState;
  /** Latest business date across project, Gate, item and history updates. */
  lastActivity?: string;
  gates: readonly Gate[];
}

export interface ReviewItem {
  id: string;
  kind: ItemKind;
  title: string;
  project: string;
  gate: string;
  /** Required for project-scoped counts and drill-down. Names are display-only. */
  projectId?: string;
  gateId?: string;
  owner?: string;
  /** Business date (YYYY-MM-DD): created for Risk, due for Action and Support. */
  date?: string;
  dateLabel?: string;
  dateChangeReason?: string;
  status: ItemCode;
  /** Optional display text. Filtering always uses the status code. */
  statusLabel?: string;
  note?: string;
  /** Include this open risk or request for help on the dashboard. */
  escalated?: boolean;
  /** @deprecated Use escalated. */
  escalateToLLT?: boolean;
  viewed: boolean;
}

export interface IntakeCampaign extends Option {
  initiativeOwner?: string;
  owners: readonly Option[];
}

export interface ProjectDraft {
  name: string;
  campaignId: string;
  ownerId: string;
  goal: string;
  planEnd: string;
}
