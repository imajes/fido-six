import { build } from "esbuild"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

process.chdir(fileURLToPath(new URL(".", import.meta.url)))
const out = resolve("dist")
const assets = [
  "appearance.js",
  "mark.svg",
  "karla.woff2",
  "dm-serif-display-latin.woff2",
  "fido-six-128.mp4",
  "fido-six-128.webp",
]
const fixed = new Set([...assets, "index.html", "notices.txt", "fido-six.zip"])
const hashed = /^(?:reader-[a-f0-9]{12}\.js|specimen-[a-f0-9]{12}\.css)$/
const digest = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12)
const read = (name) => readFileSync(name, "utf8")
const write = (dir, name, data) => writeFileSync(join(dir, name), data)

// Only manage the files this build owns. Never clear an arbitrary directory.
if (existsSync(out) && !lstatSync(out).isDirectory()) throw Error("Expected a dist directory")
const previous = existsSync(out) ? readdirSync(out) : []
for (const name of previous) {
  const file = join(out, name)
  const generated = hashed.test(name)
  if (!lstatSync(file).isFile() || !(fixed.has(name) || generated)) throw Error("Unexpected dist entry: " + name)
  if (generated && !name.includes(digest(readFileSync(file)))) throw Error("Modified asset: " + name)
}

const ofl = read("../OFL.txt")
const mit = read("../MIT.txt")
const banner = "/*! Fido Six · imajes · font data\n" + ofl + "\nRenderer and layout code\n" + mit + "*/"
const result = await build({
  loader: { ".md": "text" },
  entryPoints: ["src/audience.tsx"],
  banner: { js: banner },
  bundle: true,
  minify: true,
  metafile: true,
  write: false,
  jsx: "automatic",
  format: "esm",
  platform: "browser",
  target: ["safari16", "chrome110", "firefox113"],
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "inline",
})

function notices() {
  const entries = [
    "Fido Six · imajes\nFont drawings, metrics and spacing · OFL 1.1 · Reserved Font Name: Fido Six\n" + ofl,
    "Renderer, site code and tools · MIT\n" + mit,
    "Tom Thumb · Brian Swetland and Robey Pointer · CC0 option\nhttps://robey.lag.net/2010/01/23/tiny-monospace-font.html\nhttps://creativecommons.org/publicdomain/zero/1.0/",
    "How I made Fido Six · Film, poster and editorial text © 2026 imajes.",
    read("assets/karla-OFL.txt"),
    read("assets/dm-serif-display-OFL.txt"),
    read("src/ui/LICENSE.md"),
    read("src/octicons-LICENSE.txt"),
  ]
  const deps = new Set(["tailwindcss"])
  for (const path of Object.keys(result.metafile.inputs)) {
    const name = path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]
    if (name) deps.add(name)
  }
  for (const name of [...deps].sort()) {
    const dir = join("node_modules", name)
    const version = JSON.parse(read(join(dir, "package.json"))).version
    const license = readdirSync(dir).find((file) => /^licen[sc]e(?:\..*)?$/i.test(file))
    if (!license) throw Error("Missing license for " + name)
    entries.push(name + " " + version + "\n" + read(join(dir, license)))
  }
  return entries.join("\n\n––––––––––––––––\n\n")
}

const tmp = mkdtempSync(resolve(".build-"))
try {
  const program = process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss"
  execFileSync(resolve("node_modules/.bin", program), ["-i", "src/site.css", "-o", join(tmp, "site.css"), "--minify"], {
    stdio: "inherit",
  })
  const script = result.outputFiles[0].contents
  const css = readFileSync(join(tmp, "site.css"))
  const jsName = "reader-" + digest(script) + ".js"
  const cssName = "specimen-" + digest(css) + ".css"
  renameSync(join(tmp, "site.css"), join(tmp, cssName))
  write(tmp, jsName, script)
  write(tmp, "notices.txt", notices())
  for (const name of assets) copyFileSync(join("assets", name), join(tmp, name))
  copyFileSync("../dist/fido-six.zip", join(tmp, "fido-six.zip"))
  const html = read("index.html").replace("__APP__", jsName).replace("__STYLE__", cssName)
  write(tmp, "index.html", html)
  const expected = new Set([...fixed, jsName, cssName])
  for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g))
    if (!expected.has(match[1])) throw Error("Missing asset: " + match[1])
  mkdirSync(out, { recursive: true })
  for (const name of expected) if (name !== "index.html") renameSync(join(tmp, name), join(out, name))
  renameSync(join(tmp, "index.html"), join(out, "index.html"))
  for (const name of previous) if (!expected.has(name)) unlinkSync(join(out, name))
  console.log("Built", expected.size, "files in site/dist")
} finally {
  // Only this run's unique scratch files can be left here on an interrupted build.
  for (const name of readdirSync(tmp)) unlinkSync(join(tmp, name))
  rmdirSync(tmp)
}
