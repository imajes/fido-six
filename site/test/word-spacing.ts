import assert from "node:assert/strict"
import { composeReading } from "../src/layout"
import { D } from "../src/type"
import { wordPlan } from "../src/word-spacing"

for (const face of ["I", "TT"] as const) {
  const rows = (text: string) => composeReading(face, text).pages.flat()
  const lines = (text: string) => rows(text).map((r) => r.text)
  const width = (text: string) => rows(text)[0].end

  // A change to a letter, its bearing or its punctuation can cross the cutoff.
  assert.equal(width("ran"), 11)
  assert.deepEqual(lines("The small red fox ran"), ["The small red", "fox ran"])
  assert.equal(width("garden."), face === "I" ? 25 : 26)
  assert.deepEqual(
    lines("We found the old garden."),
    face === "I" ? ["We found the", "old garden."] : ["We found the old", "garden."],
  )
  assert.equal(width("market."), 26)
  assert.deepEqual(lines("We found the old market"), ["We found the", "old market"])
  assert.deepEqual(lines("We found the old market."), ["We found the old", "market."])

  // At a width of 65, 26 pixels is exactly 40%. Keep the preceding word.
  const plan = wordPlan(D.fonts[face], D.eligible[face], D.borders[face], 65, face === "I" ? D.adjust : {})
  assert.deepEqual(
    plan.wrap("We found the old market.".split(" "), (text) => text, () => 0),
    ["We found the", "old market."],
  )

  assert.equal(width("morning."), face === "I" ? 29 : 30)
  assert.deepEqual(lines("I left my book on the train this morning."), [
    "I left my book on",
    "the train this",
    "morning.",
  ])
  assert.deepEqual(lines("I kept my keys on the shelf until Monday."), [
    "I kept my keys on",
    "the shelf until",
    "Monday.",
  ])
}
