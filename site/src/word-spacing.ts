import type { Face, Mask } from "./type"

type Painter = (s: string, shifts: number[], gaps: number[], opens?: number[]) => any
type Boundary = { low: number; preferred: number; high: number; priority: number }
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

// Score complete lines by the dark columns between words, including side bearings.
export function wordPlan(
  font: Face,
  eligible: string[],
  openings: Record<string, string>,
  width: number,
  active: Record<string, number> = {},
  space?: number,
  forms?: ReadonlyMap<string, Mask>,
) {
  const pairs = new Set(eligible)
  const edge = (c: string) => {
    const [step, left, rows] = font[c]
    return step - left - Math.max(...rows.map((s) => s.replace(/\.+$/, "").length))
  }
  function boundary(a: string, b: string): Boundary {
    const x = a.at(-1)!,
      y = b[0],
      fixed = edge(x) + font[y][1]
    const short = a.length === 1 || b.length === 1
    const stem = /^[iI]$/.test(a) || /^[iI]$/.test(b)
    const pause = /[.,!?;:]/.test(x)
    const low = Math.max(1, (/^[0-9]{2}$/.test(x + y) ? 3 : 2) - fixed)
    const preferred = Math.max(
      low,
      space === undefined ? (stem && !pause ? 2 : 3) - fixed : Math.min(space, (short ? 3 : 4) - fixed),
    )
    const high = Math.max(preferred, (short ? 3 : 4) - fixed)
    const priority = pause ? 4 : stem ? 0 : short ? 1 : openings[x]?.includes(y) ? 2 : 3
    return { low, preferred, high, priority }
  }
  function measure(s: string) {
    const words = s.split(" ")
    const spaces = words.slice(1).map((b, i) => boundary(words[i], b))
    const possible: number[] = []
    const opens: number[] = [],
      closing: number[] = []
    let advance = 0
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== " ") advance += (forms?.get(s.slice(i, i + 2)) ?? font[s[i]])[0]
      if (!i) continue
      const p = s.slice(i - 1, i + 1)
      if (active[p] === 1) {
        opens.push(i)
        advance++
      } else if (active[p] === -1 && pairs.has(p)) {
        closing.push(i)
        advance--
      } else if (pairs.has(p)) possible.push(i)
    }
    const end = advance - edge(s.at(-1)!)
    const need = Math.max(0, end + sum(spaces.map((a) => a.low)) - width)
    if (need > possible.length) return
    const shifts = [...closing, ...possible.slice(0, need)].sort((a, b) => a - b),
      gaps = spaces.map((a) => a.preferred)
    let reach = end - need + sum(gaps),
      cost = 24 * need
    const order = spaces.map((_, i) => i).sort((a, b) => spaces[a].priority - spaces[b].priority)
    for (const i of order) {
      if (reach <= width) break
      if (gaps[i] > spaces[i].low) {
        gaps[i]--
        reach--
        cost += 9 * spaces[i].priority
      }
    }
    return { s, shifts, opens, gaps, spaces, reach, cost }
  }
  function wrap(words: string[], paint: Painter, phrase: (a: string, b: string) => number) {
    const n = words.length
    type Row = NonNullable<ReturnType<typeof measure>>
    const short = (row: Row) => 5 * row.reach <= 2 * width
    const best: Array<{ lines: number; cost: number; rows: Row[] }> = Array(n + 1)
    best[n] = { lines: 0, cost: 0, rows: [] }
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j <= n; j++) {
        const r = measure(words.slice(i, j).join(" "))
        if (!r) break
        const suffix = best[j]
        if (!suffix) continue
        const last = words[j - 1].toLowerCase()
        let cost =
          suffix.cost + r.cost + Math.floor((width - r.reach) ** 2 / (j === n ? 5 : /[.?!]$/.test(last) ? 2 : 1))
        if (j === i + 1 && n > 1) {
          if (j < n) cost += 1500
          else if (short(r)) cost += 5200
        }
        // A substantial word can close a three-line note on its own. Favor a
        // smooth taper by aiming the middle line halfway between the other two.
        if (i === 0 && suffix.lines === 2) {
          const [middle, end] = suffix.rows
          if (!end.gaps.length && !short(end)) {
            const midpoint = (r.reach + end.reach) / 2
            cost += Math.floor((middle.reach - midpoint) ** 2)
          }
        }
        if (j < n) {
          cost += Math.max(-230, phrase(last, words[j]))
          if (/^(i|he|she|it|we|they|and|by|or|was|had|did)$/.test(last)) cost += 200
        }
        const lines = suffix.lines + 1,
          prev = best[i]
        if (!prev || lines < prev.lines || (lines === prev.lines && cost < prev.cost))
          best[i] = { lines, cost, rows: [r, ...suffix.rows] }
      }
    }
    return best[0]?.rows.map((r) => paint(r.s, r.shifts, r.gaps, r.opens))
  }
  function spread(page: any[], final: boolean, paint: Painter) {
    // Re-measure here because a header can require another four-line break.
    const rows = page.map((r) => ({ ...measure(r.text)!, y: r.y }))
    const n = rows.length - Number(final)
    let low = 0,
      high = width
    const plans = rows.map(({ spaces, gaps, reach }, i) => {
      const shrink: number[] = [],
        expand: { j: number; level: number; rank: number }[] = []
      spaces.forEach((g, j) => {
        if (gaps[j] > g.low) shrink.push(j)
        for (let level = 0; level < g.high - gaps[j]; level++) expand.push({ j, level, rank: g.priority })
      })
      shrink.sort((a, b) => spaces[a].priority - spaces[b].priority)
      expand.sort((a, b) => a.level - b.level || b.rank - a.rank)
      if (i < n) {
        low = Math.max(low, reach - shrink.length)
        high = Math.min(high, reach + expand.length)
      }
      return { shrink, expand }
    })
    const goal = high >= low && (n > 1 || high === width) ? high : width
    return rows.map((r, i) => {
      if (i < n) {
        const { shrink, expand } = plans[i]
        let add = goal - r.reach
        if (add > expand.length) add = r.reach * 5 < 4 * width ? 0 : expand.filter((a) => a.rank >= 2).length
        if (add > 0) for (const { j } of expand.slice(0, add)) r.gaps[j]++
        if (add < 0) for (const j of shrink.slice(0, -add)) r.gaps[j]--
      }
      return { ...paint(r.s, r.shifts, r.gaps, r.opens), y: r.y }
    })
  }
  return { wrap, spread }
}
