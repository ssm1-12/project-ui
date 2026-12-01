export type GateCode = "Not Started" | "On Track" | "Need Attention" | "Delay" | "Pause" | "Completed" | "Stopped";
export type ItemCode = "On Track" | "Need Attention" | "Pause" | "Completed" | "Stopped";
export type ItemKind = "Action" | "Risk" | "Support";

export interface Option {
  id: string;
  label: string;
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
  owner?: string;
  planEnd?: string;
  status: GateState;
  children?: readonly Gate[];
}

export interface PortfolioProject {
  id: string;
  name: string;
  campaign: Option;
  owner: string;
  status: GateState;
  gates: readonly Gate[];
}

export interface ReviewItem {
  id: string;
  kind: ItemKind;
  title: string;
  project: string;
  gate: string;
  owner?: string;
  date?: string;
  dateLabel?: string;
  status: ItemCode;
  note?: string;
  viewed: boolean;
}

export interface IntakeCampaign extends Option {
  owners: readonly Option[];
}

export interface ProjectDraft {
  name: string;
  campaignId: string;
  ownerId: string;
  goal: string;
  planEnd: string;
}
