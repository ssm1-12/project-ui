const base = import.meta.env.BASE_URL + "project-demo/";

export const skillFiles = {
  v1: base + "v1/index.html",
  v2: base + "v2/index.html",
  designBoard: base + "design-board.svg",
} as const;
