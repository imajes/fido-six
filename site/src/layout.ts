import { D, type Face } from "./type"
import { resolveProof } from "./engine.js"
import { wordPlan } from "./word-spacing"
import { placedReading } from "./placement"

export function composeReading(key: "I" | "TT", text: string, move = true) {
  const face: Face = D.fonts[key]
  const pairs = D.eligible[key]
  const model = { fonts: { B: face }, narrow: { B: face }, pairs: { B: [pairs, pairs] } }
  const plan = wordPlan(face, pairs, D.borders[key], 64, key === "I" ? D.adjust : {})
  const rows = resolveProof(model, "B", text.trim().replace(/\s+/g, " "), {
    policy: "full",
    cut: "regular",
    wordPlan: plan,
    width: 64,
  })
  return key === "I" && !rows.error ? placedReading(rows, face, move ? D.placement : "", D.contextForms) : rows
}
