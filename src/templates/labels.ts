export interface TemplateLabels {
  project: string;
  group: string;
  stage: string;
  owner: string;
  stageOwner: string;
  groupOwner: string;
}

export interface TemplateOptions {
  title?: string;
  labels?: Partial<TemplateLabels>;
}

export function templateLabels({
  project = "项目", group = "分组", stage = "阶段", owner = "负责人",
  stageOwner = stage + owner, groupOwner = group + owner,
}: Partial<TemplateLabels> = {}): TemplateLabels {
  return { project, group, stage, owner, stageOwner, groupOwner };
}

export const defaultTemplateLabels = templateLabels();
