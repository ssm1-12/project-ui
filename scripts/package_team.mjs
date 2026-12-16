// Make the same showcase work from file://, without a web server or CDN.
import { build } from "vite";
import { execFileSync } from "node:child_process";
import { mkdtemp, copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const result = await build({
  build: {
    write: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    // One file is intentional for the disconnected copy, including the demo code.
    rolldownOptions: { output: { codeSplitting: false } },
    reportCompressedSize: false,
  },
});
const chunks = result.output.filter(f => f.type === "chunk");
const sheets = result.output.filter(f => f.fileName.endsWith(".css"));
const entry = result.output.find(f => f.fileName === "index.html");
if (chunks.length !== 1 || sheets.length !== 1 || !entry) throw Error("Expected one offline JS bundle and stylesheet.");

const html = String(entry.source)
  .replace(/<script [^>]*src="[^"]+\.js"[^>]*><\/script>/, () =>
    '<script type="module">' + chunks[0].code.replace(/<\/script/gi, "<\\/script") + "</script>")
  .replace(/<link [^>]*href="[^"]+\.css"[^>]*>/, () => "<style>" + sheets[0].source + "</style>");
if (!html.includes(chunks[0].code.slice(0, 100)) || !html.includes(String(sheets[0].source).slice(0, 100))) {
  throw Error("The offline assets could not be embedded.");
}

const out = resolve("outputs");
const staging = await mkdtemp(join(tmpdir(), "project-ui-share-"));
try {
  const bundle = join(staging, "team-resources");
  await mkdir(bundle);
  await writeFile(join(bundle, "index.html"), html);
  for (const name of ["ui-mark.svg", "project-demo/project-demo.zip", "project-demo/v1/index.html", "project-demo/v2/index.html"]) {
    const dest = join(bundle, name);
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(join("public", name), dest);
  }
  execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", bundle]);
  await mkdir(out, { recursive: true });
  const archive = join(out, "team-resources.zip");
  execFileSync("python3", ["-m", "zipfile", "-c", archive, "team-resources"], { cwd: staging });
  console.log(archive);
} finally {
  await rm(staging, { recursive: true, force: true });
}
