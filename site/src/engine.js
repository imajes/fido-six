// Measure and fit a paragraph, then paint each complete 64 × 32 page.
function resolveProof(D, key, text, opts = {}) {
  const width = opts.width || 64
  const mode = opts.mode || "fit"
  const policy = opts.policy || "flex"
  const variants = key === "TT" || opts.cut === "regular" ? [false] : opts.cut === "compact" ? [true] : [false, true]
  const actualInk = key === "B"
  const bodyRows = text
    .split("\n")
    .map((t) => t.trim().split(/\s+/).filter(Boolean))
    .filter((r) => r.length)
  if (!bodyRows.length) return { error: "Enter a line to compare." }
  if (/[^\x20-\x7e\n]/.test(text)) return { error: "Use printable ASCII or a line break." }
  if (text.length > 200) return { error: "Keep this proof to 200 characters." }
  let best
  for (const narrow of variants) {
    const f = narrow ? D.narrow[key] : D.fonts[key]
    const safe = new Set(mode === "plain" || key === "TT" ? [] : D.pairs[key][+narrow])
    const space = f[" "][0]
    // Historical proofs used one fixed trailing column. A live comparison
    // can recover every blank cell after the final glyph's rightmost dot.
    function limit(s) {
      if (!actualInk) return width
      if (!opts.liveInk) return width + 1
      const [advance, left, rows] = f[s.at(-1)]
      const ink = Math.max(...rows.map((row) => row.replace(/\.+$/, "").length))
      return width + advance - left - ink
    }
    function setLine(s, justify, unlimited = false) {
      const possible = []
      let advance = 0
      for (let i = 0; i < s.length; i++) {
        if (i && safe.has(s.slice(i - 1, i + 1))) possible.push(i)
        advance += f[s[i]][0]
      }
      const columns = limit(s)
      const deficit = unlimited ? 0 : Math.max(0, advance - columns)
      let trim = -1
      if (deficit > possible.length) {
        if (!opts.open || deficit !== possible.length + 1) return null
        const words = s.split(" ")
        trim = words.findIndex(
          (word, i) =>
            word.length >= 2 && words[i + 1]?.length >= 2 && opts.open[word.at(-1)]?.includes(words[i + 1][0]),
        )
        if (trim < 0) return null
      }
      const shifts = possible.slice(0, deficit)
      const extra = columns - advance + deficit
      const n = s.split(" ").length - 1
      const gaps = Array(n).fill(space)
      if (trim >= 0) gaps[trim] = 1
      if (justify && n && extra > 0 && extra <= (4 - space) * n) {
        for (let i = 0; i < n; i++) gaps[i] += Math.floor(((i + 1) * extra) / n) - Math.floor((i * extra) / n)
      }
      return paintLine(s, shifts, gaps)
    }
    function paintLine(s, shifts, gaps, opens = []) {
      const dots = []
      let pen = 0,
        gap = 0,
        end = 0
      for (let i = 0; i < s.length; i++) {
        // Resolve by source position. Context forms have the same advance,
        // bearings and compatible joins as the default, checked at build time.
        const [step, left, rows] = opts.forms?.get(s.slice(i, i + 2)) ?? f[s[i]]
        if (s[i] === " ") {
          pen += gaps[gap++]
          continue
        }
        if (shifts.includes(i)) pen--
        if (opens.includes(i)) pen++
        for (let y = 0; y < 6; y++)
          for (let k = 0; k < rows[y].length; k++) {
            if (rows[y][k] !== ".") {
              const x = pen + left + k
              dots.push([x, y, +rows[y][k]])
              end = Math.max(end, x + 1)
            }
          }
        pen += step
      }
      const edge = (r) => dots.filter((d) => d[1] === r).map((d) => d[0])
      return { text: s, advance: pen, end, gaps, shifts, opens, dots, top: edge(0), bottom: edge(5) }
    }
    function phraseCost(left, right) {
      if (/[.?!]$/.test(left)) return -1000
      if (/[,;]$/.test(left)) return -200
      const unit = right.toLowerCase().replace(/^[.,?!]+|[.,?!]+$/g, "")
      if (
        /[0-9]$/.test(left) &&
        /^(min|sec|am|pm|mi|km|mph|ft|inches|cm|mm|oz|degrees|minutes|hours|days|points|point|percent|people)$/.test(
          unit,
        )
      )
        return 1000
      if (/^(a|an|the|my|your|our|their)$/.test(left)) return 400
      if (/^(of|to)$/.test(left)) return 200
      if (/^(in|on|for|at|by|from)$/.test(left)) return 100
      return 0
    }
    function wrap(words) {
      if (opts.wordPlan) return opts.wordPlan.wrap(words, paintLine, phraseCost)
      const n = words.length,
        choices = Array(n + 1)
      choices[n] = { score: [0, 0, 0, 0], lines: [] }
      for (let start = n - 1; start >= 0; start--) {
        for (let end = start + 1; end <= n; end++) {
          const s = words.slice(start, end).join(" ")
          const line = setLine(s, false)
          if (!line) break
          const tail = choices[end]
          if (!tail) continue
          const spare = limit(s) - line.advance
          const cost = [
            tail.score[0] + 1,
            tail.score[1] + Number(line.gaps.includes(1)),
            tail.score[2] + (end === n && start && end === start + 1 ? 1 : 0),
            tail.score[3] + Math.floor((spare * spare) / (end < n ? 1 : 5)) + line.shifts.length * 16,
          ]
          if (opts.phrases && end < n) cost[3] += phraseCost(words[end - 1], words[end])
          const old = choices[start]?.score
          const j = old ? cost.findIndex((v, i) => v !== old[i]) : -1
          if (!old || (j >= 0 && cost[j] < old[j])) {
            choices[start] = {
              score: cost,
              lines: [end < n && mode === "fit" ? setLine(s, true) : line, ...tail.lines],
            }
          }
        }
      }
      return choices[0]?.lines
    }
    function page(rows) {
      if (rows.length > 4) return null
      let starts = [0],
        first = 6
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1].bottom,
          b = rows[i].top
        const extra = actualInk
          ? a.length && b.length
          : a.some((x) => b.some((y) => Math.abs(x - y) <= (key === "A" ? 1 : 0)))
        starts.push(starts[i - 1] + 6 + (extra ? 1 : 0))
      }
      if (!actualInk) {
        if (starts.at(-1) + 12 > 32) return null
      } else if (policy === "seven") {
        first = 5
        starts = rows.map((_, i) => i * 7)
      } else {
        first = Math.min(8, 32 - starts.at(-1) - (rows.at(-1).bottom.length ? 6 : 5))
        if (first + (rows[0].top.length ? 0 : 1) < (policy === "fixed" ? 8 : 6)) return null
        if (rows.length < 4) starts = rows.map((_, i) => i * 7)
      }
      return rows.map((line, i) => ({ ...line, y: first + starts[i] }))
    }
    // Enumerate legal four-line breaks only if the best horizontal fit
    // split at a descender. Explicit returns from the reader stay intact.
    function retry(words) {
      const n = words.length,
        cache = new Map()
      let winner = null
      function next(start, rows, cost) {
        const slot = rows.length
        for (let end = slot === 3 ? n : start + 1; end <= n - 3 + slot; end++) {
          const id = start + "-" + end
          if (!cache.has(id)) cache.set(id, setLine(words.slice(start, end).join(" "), false))
          const r = cache.get(id)
          if (!r) break
          const free = limit(r.text) - r.advance
          const score = cost + Math.floor((free * free) / (end === n ? 5 : 1)) + 16 * r.shifts.length
          const group = [...rows, r]
          if (slot < 3) {
            next(end, group, score)
            continue
          }
          const orphan = Number(end === start + 1)
          if (winner && (orphan > winner.orphan || (orphan === winner.orphan && score >= winner.score))) continue
          const p = page(group)
          if (p) winner = { orphan, score, group }
        }
      }
      next(0, [], 0)
      if (!winner) return null
      return page(winner.group.map((r, i) => (mode === "fit" && i < 3 ? setLine(r.text, true) : r)))
    }
    const groups = bodyRows.map(wrap)
    if (groups.some((v) => !v)) continue
    const pages = []
    if (actualInk && policy === "full") {
      const rows = groups.flat(),
        n = rows.length,
        best = Array(n + 1)
      best[n] = { score: [0, 0, 0, 0, 0], pages: [] }
      for (let a = n - 1; a >= 0; a--) {
        for (let b = Math.min(n, a + 5); b > a; b--) {
          const size = b - a,
            starts = [0]
          for (let i = a + 1; i < b; i++) {
            const step = size < 5 || (rows[i - 1].bottom.length && rows[i].top.length) ? 7 : 6
            starts.push(starts.at(-1) + step)
          }
          const first = rows[a].top.length ? 0 : 1,
            h = starts.at(-1) + (rows[b - 1].bottom.length ? 6 : 5) - first
          if (h > 32) continue
          const y0 = Math.floor((32 - h) / 2) - first,
            tail = best[b]
          const split = Number(b < n && !/[.?!]$/.test(rows[b - 1].text))
          const cost = [1, Number(size === 5), Number(size === 1), split, (4 - size) ** 2].map(
            (v, i) => v + tail.score[i],
          )
          const prev = best[a]?.score,
            i = prev ? cost.findIndex((v, i) => v !== prev[i]) : -1
          if (!prev || (i >= 0 && cost[i] < prev[i])) {
            const screen = rows.slice(a, b).map((r, i) => ({ ...r, y: y0 + starts[i] }))
            best[a] = { score: cost, pages: [screen, ...tail.pages] }
          }
        }
      }
      pages.push(...best[0].pages)
    } else {
      let buffer = []
      for (const row of groups.flat()) {
        if (!page([...buffer, row])) {
          pages.push(page(buffer))
          buffer = []
        }
        buffer.push(row)
      }
      if (buffer.length) pages.push(page(buffer))
    }
    if (
      actualInk &&
      !opts.open &&
      pages.length > 1 &&
      groups.length === 1 &&
      groups[0].length === 4 &&
      !["seven", "full"].includes(policy)
    ) {
      const another = retry(bodyRows[0])
      if (another) pages.splice(0, pages.length, another)
    }
    if (opts.wordPlan) {
      for (let i = 0; i < pages.length; i++)
        pages[i] = opts.wordPlan.spread(pages[i], i === pages.length - 1, paintLine)
    }
    const noTitle = actualInk && (policy === "seven" || policy === "full")
    const grids = pages.map((items, i) => {
      const grid = Array(2048).fill(0)
      function add(row, y0) {
        for (const [x, y, l] of row.dots) {
          const k = (y0 + y) * 64 + x
          if (x >= 64 || x < 0 || k < 0 || k >= 2048 || grid[k]) throw Error("Clipped or overlapping cell")
          grid[k] = l
        }
      }
      if (!noTitle) add(setLine("fido  " + (i + 1) + "/" + pages.length, false, true), 0)
      items.forEach((row) => add(row, row.y))
      return grid
    })
    if (!best || pages.length < best.pages.length) best = { pages, grids, narrow }
    if (pages.length === 1) break
  }
  return best || { error: "A word needs more columns." }
}

/** @param {number[] | null} [origins] Supply per-glyph origins to preserve an already fitted line. */
function glyphRun(font, text, origins = null) {
  const dots = new Map()
  const starts = []
  let pen = 0
  for (let i = 0; i < text.length; i++) {
    const [step, left, rows] = font[text[i]]
    const x0 = origins ? origins[i] : pen
    starts.push(x0)
    for (let y = 0; y < 6; y++)
      for (let col = 0; col < rows[y].length; col++) {
        if (rows[y][col] !== ".") dots.set(x0 + left + col + "," + y, +rows[y][col])
      }
    pen = x0 + step
  }
  return { dots, starts, pen }
}

export { resolveProof, glyphRun }
