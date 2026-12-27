import { build } from "esbuild"
import { mkdtempSync, rmdirSync, unlinkSync, existsSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

process.chdir(fileURLToPath(new URL(".", import.meta.url)))
const run = mkdtempSync(resolve(".test-"))
const outfile = resolve(run, "reader.mjs")
try {
  await build({
    loader: { ".md": "text" },
    entryPoints: ["test/reader.tsx"],
    outfile,
    bundle: true,
    packages: "external",
    platform: "node",
    format: "esm",
    jsx: "automatic",
  })
  await import(pathToFileURL(outfile).href)
} finally {
  if (existsSync(outfile)) unlinkSync(outfile)
  rmdirSync(run)
}
