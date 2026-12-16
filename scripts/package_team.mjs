// Make the same showcase work from file://, without a web server or CDN.
import { build } from "vite";
import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { mkdtemp, copyFile, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

function archivePath(name) {
  if (typeof name !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw Error("Invalid skill name: " + name);
  }
  return `project-demo/${name}.zip`;
}

async function checkedSource(path) {
  const absolute = resolve(path);
  if (await realpath(absolute) !== absolute) throw Error("Unexpected link in source: " + path);
  return absolute;
}

const manifest = await checkedSource("skills/registry.json");
const { entries } = JSON.parse(await readFile(manifest, "utf8"));
const archives = Object.keys(entries).map(archivePath);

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
const archive = join(out, "team-resources.zip");
for (const target of [out, archive]) {
  if (lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) throw Error("Unexpected link: " + target);
}
const staging = await mkdtemp(join(tmpdir(), "project-ui-share-"));
try {
  const bundle = join(staging, "team-resources");
  await mkdir(bundle);
  await writeFile(join(bundle, "index.html"), html);
  for (const name of ["ui-mark.svg", ...archives, "project-demo/v1/index.html", "project-demo/v2/index.html", "project-demo/design-board.svg"]) {
    const dest = join(bundle, name);
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(await checkedSource(join("public", name)), dest);
  }
  execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", bundle]);
  await mkdir(out, { recursive: true });
  execFileSync("python3", ["-m", "zipfile", "-c", archive, "team-resources"], { cwd: staging });
  console.log(archive);
} finally {
  await rm(staging, { recursive: true, force: true });
}
