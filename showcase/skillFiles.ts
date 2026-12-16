const base = import.meta.env.BASE_URL + "project-demo/";

export const skillFiles = {
  archive: base + "project-demo.zip",
  v1: base + "v1/index.html",
  v2: base + "v2/index.html",
} as const;
