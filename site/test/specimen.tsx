import assert from "node:assert/strict"
import { renderToStaticMarkup as render } from "react-dom/server"
import { D } from "../src/type"
import { composeReading } from "../src/layout"
import { glyphNote, glyphSample } from "../src/glyph-notes-public"
import notes from "../src/glyph-notes-public.json"
import { ReaderSpecimen, specimenLetter } from "../src/reader-specimen"
import { WordDetail, wordCrop } from "../src/word-detail"

assert.equal(Object.keys(notes).length, 95)
const descriptions = new Set<string>()
for (const char of Object.keys(D.fonts.I)) {
  assert.equal(specimenLetter("#specimen/" + encodeURIComponent(char)), char)
  const text = glyphSample(char)
  assert(text.includes(char) && /^[ -~]{1,12}$/.test(text), char)
  const note = glyphNote(char)
  assert(!/#[0-9]{2}|[a-z]·[0-9]|fewer column|more column|undefined|NaN/.test(note), char)
  assert(note.length >= 25 && !descriptions.has(note), char)
  descriptions.add(note)
  const ui = render(<WordDetail char={char} />)
  assert.equal((ui.match(/role="img"/g) ?? []).length, 2)
  for (const face of ["I", "TT"] as const) {
    const { cells, width } = wordCrop(face, text)
    assert(width <= 64 && width > 0, char)
    assert(cells.some(Boolean) && cells.every((level, i) => !level || i % 64 < width), char)
    assert.deepEqual(cells.filter(Boolean), composeReading(face, text).grids[0].filter(Boolean), char)
  }
}
assert.equal(specimenLetter("#specimen/%"), "t")
assert.equal(specimenLetter("#specimen/context"), "t")
const sheet = render(<ReaderSpecimen />)
assert(sheet.includes('id="contextual-forms"') && sheet.includes('id="context-r"'))
assert.equal(sheet.split('data-context="true"').length - 1, 6)
for (const reason of ["lowered", "ink"]) assert.equal(sheet.split('data-placement="' + reason + '"').length - 1, 5)
assert.equal(sheet.split('data-pair="').length - 1, 9)
for (const pair of Object.keys(D.contextForms).filter((key) => key.length === 2)) {
  assert(sheet.includes('data-pair="' + pair + '"'), pair)
}
for (const char of D.placement) assert(sheet.includes('id="context-' + char + '"'))
for (const label of ["Crossbar", "Turned foot"]) assert(sheet.includes('aria-label="' + label + '"'))

const normal = wordCrop("I", "little")
const noBar = wordCrop("I", "little", { bar: false, foot: true })
const noFoot = wordCrop("I", "little", { bar: true, foot: false })
const neither = wordCrop("I", "little", { bar: false, foot: false })
assert.deepEqual(normal, wordCrop("I", "little", { bar: true, foot: true }))
assert.deepEqual(neither, wordCrop("I", "lillle"))
assert.equal(D.fonts.I.l[0], D.fonts.I.t[0])
const changed = (crop: typeof normal) =>
  crop.cells.flatMap((dot: number, i: number) => (normal.cells[i] === dot ? [] : [i]))
const origins = [D.fonts.I.l[0] + D.fonts.I.i[0], D.fonts.I.l[0] + D.fonts.I.i[0] + D.fonts.I.t[0]]
assert.deepEqual(
  changed(noBar),
  origins.map((x) => 2 * 64 + x + 1),
)
assert.deepEqual(
  changed(noFoot),
  origins.map((x) => 4 * 64 + x),
)
assert.equal(changed(neither).length, 4)

console.log("Verified all 95 notes in context, 190 word crops, the 4 little states and the contextual forms.")
