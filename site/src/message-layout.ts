import { composeReading } from "./layout"
import { placedPage } from "./placement"
import { D } from "./type"

type Line = { y: number; text: string }

const endsThought = (s: string) => /[.!?]["')]*$/.test(s) && !/\b(?:Dr|Mr|Mrs|Ms|St|Prof)\.$/.test(s)
const timeOrPlace = /^(?:at (?:[A-Z]|\d|gate\b)|(?:(?:begins|starts) )?in \d+ (?:min(?:ute)?s?|hours?)\b)/

// Set a pause only where the fit already separates two thoughts. Keep a
// single trailing word with its sentence, even if it's wide enough to stand alone.
function lineGaps(page: Line[], short: boolean) {
  const breaks = page.slice(0, -1)
  const hasStop = breaks.some((row) => endsThought(row.text))
  return breaks.map(({ text }, i) => {
    if (page.length === 4) return 1
    const next = page[i + 1].text
    if (!short || !text.includes(" ") || !next.includes(" ")) return 2
    if (endsThought(text)) return 6
    return !hasStop && i === page.length - 2 && timeOrPlace.test(next) ? 4 : 2
  })
}

// Measure actual ink, including faint dots. Borrow from the outside margins
// without moving a word to another line or tightening an existing gap.
function spaceLines<T extends Line>(page: T[], grid: number[], targets: number[]) {
  const lit = Array.from({ length: 32 }, (_, y) => grid.slice(y * 64, (y + 1) * 64).some(Boolean))
  const spans = page.map(({ y }, i) => {
    const band = lit.slice(y, page[i + 1]?.y ?? 32)
    return { top: y + band.indexOf(true), bottom: y + band.lastIndexOf(true) }
  })
  if (page.some(({ y }, i) => y < 0 || spans[i].top < y)) return page
  const outer = spans[0].top + 31 - spans.at(-1)!.bottom
  const gaps = targets.map((_, i) => spans[i + 1].top - spans[i].bottom - 1)
  // Two full pauses can exceed the height of a panel. Shorten them
  // equally before resorting to the original layout.
  const required = targets.reduce((n, gap, i) => n + Math.max(0, gap - gaps[i]), 0)
  const limit = required > outer ? 4 : 6
  const added = targets.map((gap, i) => Math.max(0, Math.min(limit, gap) - gaps[i]))
  const needed = added.reduce((sum, n) => sum + n, 0)
  if (needed > outer) return page
  let shift = Math.floor((outer - needed) / 2) - spans[0].top
  if (!needed && !shift) return page
  return page.map((line, i) => {
    if (i) shift += added[i - 1]
    return { ...line, y: line.y + shift }
  })
}

// The standalone app applies the same rule in spaced_panel_grid after fitting.
export function composeMessage(key: "I" | "TT", text: string, move = true) {
  const proof = composeReading(key, text, move)
  if (proof.error) return proof
  for (const [i, original] of proof.pages.entries()) {
    if (original.length < 2 || original.length > 4) continue
    const targets = lineGaps(original, proof.pages.length === 1)
    // Recheck once after placement. The extra room can free a descender
    // to move down one row, which uses part of the gap we just made.
    for (let pass = 0; pass < 2; pass++) {
      const page = spaceLines(proof.pages[i], proof.grids[i], targets)
      if (page === proof.pages[i]) break
      const { grid, decisions } = placedPage(
        page,
        D.fonts[key],
        key === "I" && move ? D.placement : "",
        key === "I" ? D.contextForms : {},
      )
      proof.pages[i] = page
      proof.grids[i] = grid
      if (proof.placements) proof.placements[i] = decisions
    }
  }
  return proof
}
