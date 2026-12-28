import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { renderToStaticMarkup as render } from "react-dom/server"
import { D, rendered } from "../src/type"
import layouts from "./layouts.json"
import { coffee, tightWord } from "../src/about"
import { wordCrop } from "../src/word-detail"
import { ReaderRoom } from "../src/audience"
import { FilmActions } from "../src/release-film"
import { composeReading } from "../src/layout"
import { bookGrid, comparisonWord, nightPage, pagesFor, reach, visibleSpace } from "../src/flow"
import { composeMessage } from "../src/message-layout"
import { appText, appCode, appCommand, bdfPositions, cliCommand, cliText, kitPages } from "../src/download"
import { GateDetail } from "../src/gate-detail"
import { readingNote } from "../src/reading-notes"
import { messageHref, messageTitles, storyHref } from "../src/routes"
import "./analytics"
import "./film-playback"
import "./word-spacing"
import "./specimen"

const faces = ["I", "TT"] as const
const renderRoom = (path: string, firstVisit = true) => render(<ReaderRoom path={path} firstVisit={firstVisit} />)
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
assert.deepEqual(composeReading("I", "Friday").pages[0][0].shifts, [1])
assert.deepEqual(composeReading("TT", "Friday").pages[0][0].shifts, [])

function checkRepositoryLinks(view: string) {
  const links = view.match(/<a [^>]*href="https:[/][/]github[.]com[/]imajes[^"]*"[^>]*>/g) ?? []
  assert.equal(links.length, 2)
  assert(links[0].includes('id="github-header"'))
  assert(links[1].includes('id="github-footer"'))
  for (const link of links) {
    assert(link.includes('href="https://github.com/imajes/fido-six"'))
    assert(link.includes('rel="noreferrer"'))
  }
  assert(view.includes('class="repository-link"') && view.includes("View on GitHub"))
}

function visit(path: string) {
  const view = renderRoom(path)
  checkRepositoryLinks(view)
  assert.equal(view.match(/<h1\b/g)?.length, 1, path)
  assert(view.includes('aria-label="Fido Six home"') && view.includes('aria-label="Theme"'), path)
  assert(!/undefined|NaN|href="#read\/\d|#workshop/.test(view), path)
  assert(!/#\d{2,}\b/.test(view.replace(/<[^>]*>/g, "")), path)
  assert(!/(?:aria-label|title)="[^"]*#\d{2,}/.test(view), path)
  for (const section of ["try", "pixlet", "specimen", "about"]) {
    assert(view.includes('href="#' + section + '"'), path)
    assert.equal(
      view.includes('id="' + section + '"'),
      path === "#" + section || path.startsWith("#" + section + "/"),
      path,
    )
  }
  const reading = !path || path.startsWith("#read")
  assert.equal(view.includes('id="reading-title"'), reading, path)
  assert.equal(view.includes("<video"), !path, path)
  assert.equal(view.includes("Brian Swetland and Robey Pointer"), path === "#about", path)
  if (path === "#about") assert(view.includes('href="https://robey.lag.net/2010/01/23/tiny-monospace-font.html"'), path)
  const canvases = view.match(/<canvas\b[^>]*>/g) ?? []
  const boards = canvases.filter((tag) => /aspect-ratio:64\s*\/\s*32/.test(tag))
  assert.equal((view.match(/class="display-bezel"/g) ?? []).length, boards.length, path)
  assert.equal(
    boards.length > 0,
    reading || path === "#about" || path === "#try" || (path.startsWith("#pixlet") && !path.endsWith("/bdf")),
    path,
  )
  for (const board of boards) assert(/width="(1280|2048)" height="(640|1024)"/.test(board), path)
  if (reading) {
    assert(view.includes('aria-haspopup="dialog"') && view.includes("Compare with Tom Thumb"), path)
    assert(view.includes('aria-label="Reading comparison"'), path)
    for (const href of ["#read", "#read/messages", "#read/night"]) assert(view.includes('href="' + href + '"'), path)
  }
  return view
}

const front = visit("")
assert(front.includes('data-theater="true"') && front.includes('aria-label="Exit theater mode"'))
assert(front.includes('src="./fido-six-128.mp4"') && front.includes('poster="./fido-six-128.webp"'))
assert(front.includes("Skip film") && front.includes('aria-describedby="film-description"'))
assert(front.includes('class="film-purpose"') && !front.includes("fewer screen"))
assert(front.includes("a few hacks turned into a typeface") && front.includes("one dim dot"))
const back = renderRoom("#home", false)
assert(back.includes("Replay film") && !back.includes("<video") && !back.includes("data-theater"))
const nextActions = render(<FilmActions />)
for (const target of ["#try", "./fido-six.zip", "#specimen"]) assert(nextActions.includes('href="' + target + '"'))
assert(nextActions.includes("download=") && back.includes(nextActions))
assert(nextActions.includes('id="kit-film" href="./fido-six.zip"'))

const tester = visit("#try").replaceAll("&#x27;", "'")
const jill = "The train is late. I'll call Jill at 11."
assert(tester.includes('for="message"') && tester.includes('aria-describedby="text-help"'))
assert(tester.includes(jill + "</textarea>") && tester.includes(readingNote(jill, 0)!.title))
assert(tester.includes("Fido Six. Page 1. The train is late. / I'll call Jill at 11."))
assert(tester.includes("Tom Thumb. Page 1. The train is late. / I'll call Jill / at 11."))
assert(tester.includes("Adaptive descenders") && tester.includes("Graded light") && tester.includes("Contextual r"))
const about = visit("#about")
assert.equal(about.split('class="essay-cap"').length - 1, 3)
assert(about.includes("<em>very good reason</em>") && about.includes('aria-label="balcony"'))
assert(about.includes('data-placement="lowered"') && about.includes('data-placement="ink"'))
assert(about.includes('aria-label="rerun"') && !about.includes("<!-- coffee -->"))
assert(about.includes('aria-current="page">About') && about.includes("Colophon"))
assert(about.includes("<em>Fig. 1. Spacing.</em> The middle row was my experiment.") && about.includes('href="#read/messages/home"'))
for (const word of ["wig", "bead"]) {
  const stock = wordCrop("TT", word)
  assert.deepEqual(tightWord(word).cells.filter(Boolean), stock.cells.filter(Boolean))
}
const unlit = coffee(0),
  faint = coffee(1),
  bright = coffee(3)
assert.deepEqual(faint, wordCrop("I", "coffee"))
assert.equal(faint.cells.filter((x, i) => x !== unlit.cells[i]).length, 2)
assert.equal(bright.cells.filter((x, i) => x !== faint.cells[i]).length, 2)
const kit = visit("#pixlet")
assert(kit.includes("Use in your own app") && kit.includes("Already have a Pixlet app?"))
assert(kit.includes('class="wrap download-guide"') && !kit.includes('class="wrap kit"'))
assert(!kit.includes("five lines from your own app"))
assert(kit.includes('href="./fido-six.zip" download=') && kit.includes("OFL 1.1") && kit.includes("MIT"))
assert(kit.includes('id="kit-guide" href="./fido-six.zip"'))
assert(kit.includes("Suggest a change") && kit.includes('aria-label="' + appText + '"'))
assert(kit.includes("Type one space between words") && kit.includes("def main(config):"))
assert(kit.includes("return render.Root(child = fido_text(message))") && kit.includes("Copy Pixlet example"))
assert.equal(kit, renderRoom("#pixlet/app"))
const start = visit("#pixlet/tronbyt")
assert(start.includes("Try a longer message") && start.includes('aria-label="' + D.example + '"'))
for (const [href] of kitPages) {
  const view = visit(href)
  assert(view.includes('href="' + href + '" aria-current="page"'), href)
}
assert(start.includes('data-slot="textarea"') && start.includes('data-slot="button"'))
assert(!start.includes("Next screen") && !start.includes("Previous screen"))
const shell = readFileSync("src/site.css", "utf8")
const guide = readFileSync("src/download.css", "utf8")
assert(
  !/\.kit\s*\{|\.download-guide\s*\{/.test(shell),
  "The shared CSS must not apply an outer grid to the download guide",
)
assert(/\.download-guide\s*\{\s*display:\s*block/.test(guide))
assert(/\.kit-example\s*\{\s*display:\s*grid/.test(guide))
const readme = readFileSync("../package/README.md", "utf8")
assert(readme.includes(appCode))
assert(readme.includes(cliCommand.replaceAll(" \\\n  ", " ")))
assert(readme.includes(appCommand))
const exampleStar = readFileSync("../pixlet/fido-six-127.star", "utf8")
assert(exampleStar.includes("def fido_text(text, screen = 1):"))
const bdf = readFileSync("../font/fido-six-127-1bit.bdf", "utf8")
for (const { char, advance, rows } of bdfPositions("wig")) {
  const drawing = bdf.split("ENCODING " + char.charCodeAt(0) + "\n")[1].split("ENDCHAR")[0]
  assert(drawing.includes("DWIDTH " + advance + " 0\n"))
  const bitmap = drawing
    .split("BITMAP\n")[1]
    .trim()
    .split("\n")
    .map((v) => parseInt(v, 16))
  assert.deepEqual(
    rows.map((r) =>
      parseInt(
        Array.from(r, (v) => (v === "." ? "0" : "1"))
          .join("")
          .padEnd(8, "0"),
        2,
      ),
    ),
    bitmap,
  )
}
const inShell = renderRoom("#pixlet/terminal")
assert(inShell.includes("pixlet render --output train.webp") && inShell.includes(cliText))
const inApp = renderRoom("#pixlet/app")
assert(inApp.includes("fido_text(message)") && inApp.includes(appText))
assert(renderRoom("#pixlet/bdf").includes("DWIDTH"))
assert.deepEqual(
  bdfPositions("wig").map((g) => [g.char, g.x, g.advance]),
  [
    ["w", 0, 5],
    ["i", 5, 2],
    ["g", 7, 4],
  ],
)
assert.deepEqual(
  bdfPositions("wig", 1).map((g) => g.x),
  [0, 6, 9],
)
assert(composeReading("I", D.chapters[3].text).pages.length > 1)
const specimen = visit("#specimen")
assert.equal(specimen.match(/id="specimen-[0-9]+"/g)?.length, 95)
assert(specimen.includes("Inspect Lowercase r") && specimen.includes("Inspect Word space"))

for (const [hash, label] of [
  ["t", "Lowercase t"],
  ["r", "Lowercase r"],
  ["%2F", "/"],
  ["%20", "Word space"],
]) {
  const single = visit("#specimen/" + hash)
  assert(single.includes("<h3>" + label + "</h3>"), hash)
}
assert(visit("#specimen/context").includes('id="contextual-forms"'))

const stories = visit("#read")
for (const view of [front, back, stories]) {
  assert(view.includes('href="#read/sunday" aria-current="page"'))
  assert(view.includes("<span>Sunday</span><span>Page 1 of 2</span>"))
}
assert(stories === renderRoom("#read/sunday") && stories === renderRoom("#read/unknown"))
assert(stories === renderRoom("#read/sunday/999"))
let readingPages = 0
for (const [i, story] of D.chapters.entries()) {
  const href = storyHref(i)
  const pages = pagesFor(story.text, "I")
  assert(stories.includes('href="' + href + '"'))
  for (const [page] of pages.entries()) {
    const suffix = page ? "/" + (page + 1) : ""
    const view = visit(href + suffix)
    assert(view === renderRoom("#read/" + story.id + suffix), href)
    assert(view.includes('href="' + href + '" aria-current="page"'))
    assert(view.includes('aria-label="Story page ' + (page + 1) + '" aria-pressed="true"'))
    assert(view.includes('aria-label="Story display"') && view.includes("Show text"))
    const n = nightPage(i, page)
    const night = visit("#read/night/" + n)
    assert(night === renderRoom("#read/93/" + n), "Night page " + n)
    assert(night.includes('href="' + href + "/" + (page + 1) + '"'))
    assert(night.includes("Solid dots") && night.includes("Night estimate"))
    assert.equal(night.match(/<canvas\b/g)?.length, 2)
    readingPages += 2
  }
}
const night = visit("#read/night")
assert(night === renderRoom("#read/93") && night === renderRoom("#read/night/invalid"))
const messages = visit("#read/messages")
assert(messages === renderRoom("#read/messages/flight") && messages === renderRoom("#read/messages/invalid"))
for (const [i, title] of messageTitles.entries()) {
  const href = messageHref(i)
  const view = visit(href)
  assert(view === renderRoom("#read/85/" + (i + 1)), href)
  assert(view.includes('href="' + href + '" aria-current="page"'))
  assert(view.includes('aria-label="Message display"') && view.includes("<span>" + title + "</span>"))
  assert(view.includes(i === 1 ? "Check the gate" : "Show text"))
  readingPages++
}

// Ask for a reading before revealing the gate. The difference really is one dot.
assert(D.messages[1].includes("gate G9") && !messages.includes("G9"))
const gates = render(<GateDetail />)
for (const name of Object.values(D.names))
  for (const gate of ["G9", "69"]) assert(gates.includes('aria-label="' + name + " " + gate + '"'))
const six = D.fonts.TT["6"][2].slice()
six[4] = "." + six[4].slice(1)
assert.equal(D.fonts.TT["6"][2][4][0], "3")
assert.deepEqual(six, D.fonts.TT.G[2])
assert(gates.includes("The gate is G9.") && gates.includes("69"))

let screens = 0
for (const text of Object.keys(layouts)) {
  const count = Math.max(...faces.map((face) => layouts[text][face].length))
  for (let page = 0; page < count; page++) {
    const note = readingNote(text, page)
    assert(note?.title && note.body, text + " page " + (page + 1))
  }
  assert.equal(readingNote(text, count), undefined)
  for (const key of faces) {
    const result = composeReading(key, text)
    assert(!result.error)
    assert.deepEqual(
      result.pages.map((p) => p.map(({ y, text, shifts, gaps, advance }) => [y, text, shifts, gaps, advance])),
      layouts[text][key],
    )
    const rows = pagesFor(text, key).flat()
    assert.equal(rows.map((row) => row[1]).join(" "), text)
    for (const row of rows) {
      assert(reach(key, row) <= 64)
      for (let i = 1; i <= row[3].length; i++) {
        const gap = visibleSpace(key, row, i)
        assert(gap >= 2 && gap <= 4, key + " " + row[1] + " gap " + gap)
      }
    }
    const shown = composeMessage(key, text)
    assert.deepEqual(
      shown.pages.map((page) => page.map(({ y, ...line }) => line)),
      result.pages.map((page) => page.map(({ y, ...line }) => line)),
    )
    for (const [page, values] of shown.grids.entries()) {
      assert.deepEqual(bookGrid(key, text, page, true).cells, rendered(values, "#EDECE1", true).cells)
      screens++
    }
  }
}
for (const key of faces)
  for (const text of ["", "a".repeat(201), "bad ☃", "W".repeat(35)]) assert(composeReading(key, text).error)
assert.throws(() => pagesFor(jill, "unknown"), /Unknown face/)
assert.equal(readingNote("A different message", 0), undefined)
for (const text of [D.example, "Leaving at 5:14.", "The girl took her yellow bag.", "A 15% drop?"]) {
  const a = composeReading("I", text),
    b = composeReading("I", text, false)
  assert.deepEqual(a.pages, b.pages)
  assert(a.grids.every((p) => p.length === 2048))
}
// Keep the observations in the reading notes true of the actual panels.
const [visitor, tracks, lost, sunday] = D.chapters.map((s) => s.text)
const lines = (text: string, key = "I", page = 0) => pagesFor(text, key)[page].map((r) => r[1])
const placements = (text: string) => composeMessage("I", text).placements[1].map((d) => [d.word, d.reason])
assert.equal(new Set(pagesFor(visitor, "I")[0].map((row) => reach("I", row))).size, 1)
for (const word of ["rug.", "dog"]) assert(placements(visitor).some(([w, why]) => w === word && why === "lowered"))
assert.equal(lines(tracks)[0], "It snowed all night.")
assert(lines(tracks, "TT")[1].startsWith("night."))
assert(placements(tracks).some(([w, why]) => w === "They" && why === "ink"))
assert(placements(tracks).some(([w, why]) => w === "my" && why === "lowered"))
assert.deepEqual(lines(lost), lines(lost, "TT"))
assert(placements(lost).some(([w, why]) => w === "Only" && why === "ink"))
assert(lines(sunday).at(-1)!.endsWith("there,") && lines(sunday, "TT", 1)[0].startsWith("there,"))
assert.equal(lines(sunday, "I", 1).at(-1), "on the floor.")
assert.equal(comparisonWord(lost), "woman")
assert.equal(comparisonWord(D.messages[3]), "morning")
assert.equal(comparisonWord(D.messages[5]), "warm")
assert.equal(comparisonWord(lost, 1), undefined)
assert.equal(lines(D.messages[0]).at(-1), "I'll switch it off.")
assert.deepEqual(lines(D.messages[2]), ["I'll be home in ten.", "Leave a light on."])
assert.equal(lines(D.messages[4]).length, 1)
assert.equal(lines(D.messages[6], "TT").length, lines(D.messages[6]).length + 1)
assert.equal(lines(D.messages[7])[0], "Your next meeting")
assert.equal(lines(D.messages[7], "TT").at(-1), "in 5 minutes")
assert.equal(lines(D.messages[8]).at(-1), "if it stops raining.")
assert.equal(pagesFor(D.messages[8], "TT").length, 2)

// Count clear rows from the finished drawing. A dim tip is still ink.
function darkRows(text: string, key: "I" | "TT", sheet = 0) {
  const proof = composeMessage(key, text)
  const cells = proof.grids[sheet]
  const lit = Array.from({ length: 32 }, (_, y) => cells.slice(64 * y, 64 * (y + 1)).some(Boolean))
  const page = proof.pages[sheet]
  const extents = page.map(({ y }, i) => {
    const band = lit.slice(y, page[i + 1]?.y ?? 32)
    assert(band.some(Boolean), text)
    return [y + band.indexOf(true), y + band.lastIndexOf(true)]
  })
  return extents.slice(1).map(([top], i) => top - extents[i][1] - 1)
}
for (const [index, expected] of [
  [
    0,
    [
      [2, 6],
      [2, 2],
    ],
  ],
  [1, [[4], [4]]],
  [2, [[6], [2, 2]]],
  [
    3,
    [
      [2, 2],
      [2, 2],
    ],
  ],
  [4, [[], [4]]],
  [5, [[2, 2], [2]]],
  [6, [[4], [2, 2]]],
  [7, [[4], [2, 4]]],
  [8, [[1, 2, 1], [2]]],
] as const) {
  const text = D.messages[index]
  for (const [i, key] of faces.entries()) assert.deepEqual(darkRows(text, key), expected[i], key + " " + text)
}
assert.deepEqual(darkRows(jill, "I"), [6])
assert.deepEqual(darkRows(jill, "TT"), [6, 2])
assert.deepEqual(darkRows(tracks, "I"), [1, 1, 1])
assert.equal(screens, 35)
assert.equal(readingPages, 25)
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
console.log("Verified", readingPages, "reading pages,", screens, "screens, both faces, and the film destinations.")
