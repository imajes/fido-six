import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Moon, Sun, Monitor, ChevronDown } from "lucide-react"
import { Button } from "./ui/button"
import { Switch } from "./ui/switch"
import { D, Grid, dark, inactive } from "./type"
import profile from "./profile.json"

// Neutral, radially averaged spots at 0.05-pitch intervals. Only the
// reading room applies this camera model. The grid still supplies every origin.
function spotTile(diameter: number, stops: number[]) {
  const tile = document.createElement("canvas")
  tile.width = tile.height = diameter
  const c = tile.getContext("2d")!
  const r = diameter / 2
  const paint = c.createRadialGradient(r, r, 0, r, r, r)
  stops.forEach((value, i) => {
    const rgb = [7, 11, 13].map((base) => Math.round(base + ((255 - base) * value) / 255))
    paint.addColorStop(i / (stops.length - 1), "rgb(" + rgb.join(",") + ")")
  })
  c.fillStyle = paint
  c.fillRect(0, 0, diameter, diameter)
  return tile
}

export function Matrix({
  grid,
  label,
  cut = "dot",
  back = dark,
  off = inactive,
  className = "",
  glow = false,
  night = false,
}: {
  grid: Grid
  label: string
  cut?: "dot" | "box"
  back?: string
  off?: string
  className?: string
  glow?: boolean
  night?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { cols, rows, cells } = grid
  const s = night ? 32 : cols > 34 ? 20 : 32
  useLayoutEffect(() => {
    const c = ref.current,
      ctx = c?.getContext("2d")
    if (!c || !ctx) return
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = night ? "#070B0D" : back
    ctx.fillRect(0, 0, c.width, c.height)
    if (night) {
      const dim = spotTile(s, profile.dim),
        full = spotTile(s, profile.full)
      for (let i = 0; i < cells.length; i++) {
        if (!cells[i]) continue
        // All input inks here are neutral. The dim drawing has a red
        // channel of 158 and the solid drawing has a red channel of 237.
        const image = parseInt(cells[i].slice(1, 3), 16) < 198 ? dim : full
        ctx.drawImage(image, (i % cols) * s, Math.floor(i / cols) * s)
      }
      return
    }
    for (let layer = glow ? 0 : 1; layer <= 1; layer++) {
      for (let i = 0; i < cells.length; i++) {
        if (!layer && !cells[i]) continue
        const x = i % cols,
          y = Math.floor(i / cols)
        const a = (x + 0.5) * s,
          b = (y + 0.5) * s
        ctx.fillStyle = cells[i] || off
        if (!layer) {
          const r = ctx.createRadialGradient(a, b, s * 0.19, a, b, s * 0.84)
          r.addColorStop(0, cells[i] + "45")
          r.addColorStop(1, cells[i] + "00")
          ctx.fillStyle = r
          ctx.fillRect(a - s, b - s, 2 * s, 2 * s)
        } else if (cut === "box") {
          ctx.fillRect(x * s + s * 0.045, y * s + s * 0.045, s * 0.91, s * 0.91)
        } else {
          ctx.beginPath()
          ctx.arc(a, b, (cells[i] ? (glow ? 0.401 : 0.418) : 0.3) * s, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  }, [grid, cut, off, back, glow, night, s])
  return (
    <canvas
      className={"matrix " + className}
      width={cols * s}
      height={rows * s}
      role="img"
      aria-label={label}
      style={{ aspectRatio: cols + " / " + rows }}
      ref={ref}
    >
      {label}
    </canvas>
  )
}

// The wordmark is set from the released masks. Extra tracking belongs only
// to the logo. The proofs and the Pixlet reader keep their own advances.
export function logoLetters() {
  let pen = 0
  return Array.from("Fido Six").flatMap((char, i) => {
    if (char === " ") {
      pen += 1.75
      return []
    }
    const [advance, left, rows] = D.fonts.I[char]
    const start = pen + left
    pen += advance + 0.32
    return [{ char, i, start, rows: rows as string[] }]
  })
}
export function DotWordmark() {
  const letters = logoLetters()
  const last = letters.at(-1)!
  const width = last.start + last.rows[0].length
  return (
    <svg
      className="dot-signature"
      viewBox={"0 0 " + width + " 5"}
      width={width * 5}
      height={25}
      role="img"
      aria-label="Fido Six"
      focusable="false"
    >
      {letters.map(({ char, i, start, rows }) => (
        <g key={i} data-letter={char} fill={i < 4 ? "currentColor" : "var(--green)"}>
          {rows.map((row, y) =>
            Array.from(row, (value, x) =>
              value === "." ? null : (
                <circle
                  key={x + "-" + y}
                  cx={start + x + 0.5}
                  cy={y + 0.5}
                  r={0.405}
                  fill={char === "i" && y === 0 ? "var(--clay)" : undefined}
                  opacity={+value / 3}
                />
              ),
            ),
          )}
        </g>
      ))}
    </svg>
  )
}
export function Wordmark() {
  return (
    <a className="wordmark" href="#home" aria-label="Fido Six home">
      <DotWordmark />
    </a>
  )
}
export function Appearance() {
  const [choice, change] = useState(
    typeof document === "undefined" ? "dark" : document.documentElement.dataset.choice || "dark",
  )
  const Icon = choice === "system" ? Monitor : choice === "light" ? Sun : Moon
  useEffect(() => {
    const sync = () => change(document.documentElement.dataset.choice || "dark")
    window.addEventListener("fido-theme", sync)
    return () => window.removeEventListener("fido-theme", sync)
  }, [])
  return (
    <label className="appearance">
      <Icon size={16} />
      <select
        aria-label="Theme"
        title="Theme"
        value={choice}
        onChange={(e) => {
          ;(window as any).selectTheme(e.target.value)
        }}
      >
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="system">System</option>
      </select>
      <ChevronDown size={14} />
    </label>
  )
}
export function Arrows({ prev, next, what, disabledPrev = false, disabledNext = false }) {
  return (
    <div className="arrows">
      <Button
        variant="outline"
        size="icon"
        className="round-button"
        aria-label={"Previous " + what}
        onClick={prev}
        disabled={disabledPrev}
      >
        <ChevronLeft />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="round-button"
        aria-label={"Next " + what}
        onClick={next}
        disabled={disabledNext}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}
export function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle">
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
      {label}
    </label>
  )
}
export function TextLink({ href, children, external = false }) {
  return (
    <a href={href} className="text-link">
      {children}
      {external ? <ArrowUpRight size={17} /> : <ArrowRight size={17} />}
    </a>
  )
}
export const Id = ({ children }) => <span className="id">#{children}</span>
export function Tag({ face }) {
  return (
    <span className="face-tag">
      <span className="swatch" style={{ background: D.colors[face] }} />
      {D.names[face]}
    </span>
  )
}
export function MenuRow({ items, selected, onSelect, label }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map(([key, name]) => (
        <button
          key={key}
          className="seg-button"
          type="button"
          aria-pressed={key === selected}
          onClick={() => onSelect(key)}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
