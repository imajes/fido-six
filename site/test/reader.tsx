import assert from "node:assert/strict"
import { renderToStaticMarkup as render } from "react-dom/server"
import { D, rendered } from "../src/type"
import layouts from "./layouts.json"
import { ReaderRoom } from "../src/audience"
import { FilmActions } from "../src/release-film"
import { composeReading } from "../src/layout"
import { proofSummary } from "../src/release"
import { bookGrid } from "../src/flow"
const renderRoom = (path) => render(<ReaderRoom path={path} />)
assert.deepEqual(Object.keys(D.contextForms).sort(), ["r", ..."bhklmptuw".split("").map((c) => "r" + c)].sort())
for (const move of [false, true]) {
  const run = composeReading("I", "rerun", move)
  assert(!run.error)
  const y = run.pages[0][0].y + 2
  assert.equal(run.grids[0][64 * y + 2], 3)
  assert.equal(run.grids[0][64 * y + 10], 2)
  const row = composeReading("I", "rare rn ru r.", move)
  const raw = row.pages[0][0]
  assert.equal(row.grids[0][64 * (raw.y + 2) + 2], 3)
}
assert.equal(D.contextForms.r[2][2], "3.3")
assert.equal(D.contextForms.ru[2][2], "3.2")
assert.equal(D.contextForms.rn, undefined)
const front = renderRoom("")
function checkRepositoryLinks(view: string) {
  const links = view.match(/<a [^>]*href="https:[/][/]github[.]com[/]imajes[^"]*"[^>]*>/g) ?? []
  assert.equal(links.length, 2)
  for (const link of links) {
    assert(link.includes('href="https://github.com/imajes/fido-six"'))
    assert(link.includes('rel="noreferrer"'))
  }
  assert(view.includes('class="repository-link"') && view.includes("View on GitHub"))
}
checkRepositoryLinks(front)
assert(front.includes('data-theater="true"') && front.includes('aria-label="Exit theater mode"'))
assert(!front.includes("imajes on GitHub"))
assert(front.includes("Fido Six uses one fewer screen."))
assert(front.includes('href="./fido-six.zip"'))
assert(
  front.includes("Suggest a change") &&
    front.includes("OFL 1.1") &&
    front.includes('href="https://github.com/imajes/fido-six"'),
)
assert(front.includes('src="./fido-six-128.mp4"') && front.includes('poster="./fido-six-128.webp"'))
assert(front.includes("Skip film") && front.includes('id="specimen"') && front.includes('href="#specimen"'))
assert.equal((front.match(/id="specimen-[0-9]+"/g) || []).length, 95)
assert(front.includes("Inspect Lowercase r") && front.includes("Inspect Word space"))
assert.equal((front.match(/<title>[1-6][A-F] · (?:off|faint|medium|full)<\/title>/g) || []).length, 72)
const nextActions = render(<FilmActions />)
for (const target of ["#try", "./fido-six.zip", "#specimen"]) assert(nextActions.includes('href="' + target + '"'))
assert(nextActions.includes("download=") && nextActions.includes("Explore the specimen"))
assert(front.includes("w</strong> takes " + D.fonts.I.w[0]))
const routes = [
  ...D.chapters.map((s) => "#read/" + s.id),
  ...D.messages.map((s, i) => "#read/85/" + (i + 1)),
  "#read/93",
]
for (const url of routes) {
  const view = renderRoom(url)
  checkRepositoryLinks(view)
  assert(view.includes("Compare with Tom Thumb"), url)
  assert(!/undefined|NaN/.test(view), url)
}
let screens = 0
for (const text of Object.keys(layouts)) {
  for (const key of ["I", "TT"]) {
    const result = composeReading(key, text)
    assert(!result.error)
    assert.deepEqual(
      result.pages.map((p) => p.map(({ y, text, shifts, gaps, advance }) => [y, text, shifts, gaps, advance])),
      layouts[text][key],
    )
    for (const [page, values] of result.grids.entries()) {
      assert.deepEqual(bookGrid(key, text, page, true).cells, rendered(values, "#EDECE1", true).cells)
      screens++
    }
  }
}
for (const text of ["", "a".repeat(201), "bad ☃", "W".repeat(35)]) assert(composeReading("I", text).error)
for (const text of [D.example, "Leaving at 5:14.", "The girl took her yellow bag.", "A 15% drop?"]) {
  const a = composeReading("I", text),
    b = composeReading("I", text, false)
  assert.deepEqual(a.pages, b.pages)
  assert(a.grids.every((p) => p.length === 2048))
}
const compare = (t) => proofSummary(composeReading("I", t), composeReading("TT", t))
assert.equal(compare(D.chapters[0].text), "Fido Six uses one fewer line.")
assert.equal(compare(D.messages[5]), "Tom Thumb uses one fewer line.")

assert.equal(screens, 35)
assert.equal(routes.length, 14)
assert.deepEqual(Object.keys(layouts), [...D.chapters.map((s) => s.text), ...D.messages])
assert.equal(Object.keys(D.fonts.TT).length, 95)
assert.equal(Object.keys(D.fonts.I).length, 95)
for (const [key, face] of Object.entries(D.fonts)) {
  for (let code = 32; code <= 126; code++) {
    const [advance, left, rows] = face[String.fromCharCode(code)]
    assert.equal(rows.length, 6)
    assert(advance >= 1 && advance <= 6 && left >= 0)
    for (const row of rows)
      assert(/^[.123]+$/.test(row) && row.length + left <= advance, key + " U+" + code.toString(16))
  }
}
console.log("Verified", routes.length, "reading views,", screens, "screens, both faces, and the film destinations.")
