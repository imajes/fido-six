import source from "../../font/fido-six-127.json"
import reference from "./tom-thumb.json"
import examples from "./examples.json"
import { glyphRun } from "./engine.js"

export type Mask = [number, number, string[]]
export type Face = Record<string, Mask>
export type Grid = { cols: number; rows: number; cells: string[] }

function masks(glyphs: Record<string, { advance: number; left: number; rows: string[] }>): Face {
  return Object.fromEntries(
    Object.entries(glyphs).map(([key, drawing]) => [key, [drawing.advance, drawing.left, drawing.rows] as Mask]),
  )
}

const { layout } = source
export const D = {
  ...examples,
  example: source.pixlet.default_text,
  names: examples.names as Record<string, string>,
  colors: examples.colors as Record<string, string>,
  fonts: { I: masks(source.glyphs), TT: masks(reference.glyphs) } as Record<string, Face>,
  contextForms: masks(source.contextual_forms.forms),
  placement: layout.descenders,
  adjust: layout.pair_adjustments,
  eligible: { I: Object.keys(layout.eligible_pair_adjustments), TT: [] as string[] },
  borders: { I: layout.border_openings, TT: reference.openings },
}
export const white = "#F9F5E7",
  dark = "#101B21",
  inactive = "#213039"
export const blank = (cols = 64, rows = 32): Grid => ({ cols, rows, cells: Array(cols * rows).fill("") })
export const run = (font: Face, txt: string, origins?: number[]) => glyphRun(font, txt, origins)
export const hex = (v: number) =>
  Math.min(255, Math.max(0, Math.round(v)))
    .toString(16)
    .padStart(2, "0")
export function intensity(rgb: string, level: number) {
  return "#" + [1, 3, 5].map((i) => hex((parseInt(rgb.slice(i, i + 2), 16) * level) / 3)).join("")
}
export function at(grid: Grid, x: number, y: number, color: string) {
  if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows)
    throw Error("Outside matrix: " + [x, y, grid.cols, grid.rows].join(","))
  grid.cells[y * grid.cols + x] = color
}
export function rendered(values: number[], hue = white, graded = true): Grid {
  return { cols: 64, rows: 32, cells: values.map((v) => (v ? (graded ? intensity(hue, v) : hue) : "")) }
}
