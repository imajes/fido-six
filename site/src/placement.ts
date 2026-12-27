import type { Face, Mask } from "./type"

export type Placement = { line: number; index: number; word: string; char: string; reason: "lowered" | "edge" | "ink" }
export type ContextForms = Record<string, Mask>
type Dot = [number, number, number]

// Resolve *after* justification and paging. Retain the actual per-letter origins
// so dim cells, punctuation and emergency tightening count at their final x.
export function placedPage(page: any[], face: Face, letters: string, contextForms: ContextForms = {}) {
  const grid = Array<number>(64 * 32).fill(0)
  const decisions: Placement[] = []
  const put = (dots: Dot[], dy: number, clear = false) => {
    for (const [x, y, v] of dots) {
      const index = (y + dy) * 64 + x
      if (x < 0 || x >= 64 || y + dy < 0 || y + dy >= 32 || (!clear && grid[index])) throw Error("Invalid placed cell")
      grid[index] = clear ? 0 : v
    }
  }
  const nearInk = ([x, y]: Dot) => {
    for (let row = y; row <= Math.min(31, y + 2); ++row)
      for (let col = Math.max(0, x - 1); col <= Math.min(63, x + 1); ++col) if (grid[row * 64 + col]) return true
    return false
  }
  for (let line = page.length - 1; line >= 0; line--) {
    const { text, shifts, opens, gaps, y, advance } = page[line]
    const moves: { index: number; char: string; dots: Dot[] }[] = []
    let pen = 0,
      gap = 0
    for (let i = 0; i < text.length; i++) {
      const char = text[i]
      if (char === " ") {
        pen += gaps[gap++]
        continue
      }
      if (shifts.includes(i)) pen--
      if (opens.includes(i)) pen++
      const [step, left, rows] = contextForms[text.slice(i, i + 2)] ?? contextForms[char] ?? face[char]
      const dots: Dot[] = []
      rows.forEach((s, dy) => {
        for (let dx = 0; dx < s.length; dx++) if (s[dx] !== ".") dots.push([pen + left + dx, y + dy, Number(s[dx])])
      })
      put(dots, 0)
      if (letters.includes(char) && /[123]/.test(rows[5])) moves.push({ index: i, char, dots })
      pen += step
    }
    if (pen !== advance || gap !== gaps.length) throw Error("Placement changed line width")
    // Read the lower line in its final state. On this line, keep every other
    // letter in place while checking a single one, in normal reading order.
    for (const { index, char, dots } of moves) {
      put(dots, 0, true)
      const reason = dots.some(([, y]) => y >= 31) ? "edge" : dots.some(nearInk) ? "ink" : "lowered"
      put(dots, reason === "lowered" ? 1 : 0)
      const end = text.indexOf(" ", index)
      const word = text.slice(text.lastIndexOf(" ", index) + 1, end < 0 ? text.length : end)
      decisions.push({ line, index, char, word, reason })
    }
  }
  decisions.sort((a, b) => a.line - b.line || a.index - b.index)
  return { grid, decisions }
}

export function placedReading(reading, face: Face, letters: string, contextForms: ContextForms = {}) {
  if (!reading.pages || (!letters && !Object.keys(contextForms).length)) return reading
  const placed = reading.pages.map((page) => placedPage(page, face, letters, contextForms))
  return { ...reading, grids: placed.map((p) => p.grid), placements: placed.map((p) => p.decisions) }
}
