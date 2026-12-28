import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { track } from "./analytics"

const asciiGlyphs = Array.from({ length: 95 }, (_, index) => String.fromCharCode(index + 32))

const oneLine = (value: string) => value.trim().replace(/\s+/g, " ")
const initialGlyph = (value: string) => (value.length === 1 && value >= " " && value <= "~" ? value : "")
const codePoint = (value: string) => "U+" + value.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")
const glyphLabel = (value: string) => (value === " " ? "Space" : value) + " · " + codePoint(value)
const glyphPrompt = (value: string) => (value === " " ? "space" : "“" + value + "”") + " (" + codePoint(value) + ")"

export function Suggestion({ glyph = "", example = "", cell = "" }) {
  const [selected, setSelected] = useState(() => initialGlyph(glyph))
  const [word, setWord] = useState(example)
  const [issue, setIssue] = useState("")
  const [status, setStatus] = useState("")
  const details = useRef<HTMLDetailsElement>(null)
  const copyField = useRef<HTMLTextAreaElement>(null)
  const matrixCell = glyph === selected ? oneLine(cell).slice(0, 12) : ""

  useEffect(() => {
    setSelected(initialGlyph(glyph))
    setWord(example)
    setIssue("")
    setStatus("")
    if (details.current) details.current.open = false
  }, [glyph, example, cell])

  const prompt = useMemo(() => {
    const subject = selected ? glyphPrompt(selected) : "[choose a glyph]"
    const context = oneLine(word) || "[word or example]"
    const change = oneLine(issue) || "[what you would change]"
    return (
      "Fido Six · " + subject + " in “" + context + "”" + (matrixCell ? " · cell " + matrixCell : "") + " · " + change
    )
  }, [selected, word, issue, matrixCell])

  const ready = Boolean(selected && oneLine(word) && oneLine(issue))

  async function copy(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    let copied = false
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(prompt)
        copied = true
      } catch {
        copied = false
      }
    }
    track.copy("suggestion", copied)
    if (copied) setStatus("Copied. Paste it in the conversation where you found Fido Six.")
    else {
      setStatus("Copy the selected text, then paste it in the conversation where you found Fido Six.")
      requestAnimationFrame(() => copyField.current?.select())
    }
  }

  const change = (update: () => void) => {
    update()
    setStatus("")
  }

  return (
    <details className="suggestion" ref={details}>
      <summary>Suggest a change</summary>
      <form onSubmit={copy}>
        <p>If something feels off, say where you saw it and what you would try. Small observations are welcome.</p>
        <div className="suggestion-fields">
          <label>
            <span>Which glyph?</span>
            <select
              required
              value={selected}
              onChange={(event) => change(() => setSelected(event.target.value))}
              aria-label="Glyph to change"
            >
              <option value="" disabled>
                Choose a glyph
              </option>
              {asciiGlyphs.map((value) => (
                <option key={codePoint(value)} value={value}>
                  {glyphLabel(value)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>In which word did it happen?</span>
            <input
              required
              type="text"
              maxLength={120}
              value={word}
              onChange={(event) => change(() => setWord(event.target.value))}
              placeholder="river"
              autoComplete="off"
            />
          </label>
          <label className="suggestion-issue">
            <span>What would you change?</span>
            <textarea
              required
              rows={2}
              maxLength={500}
              value={issue}
              onChange={(event) => change(() => setIssue(event.target.value))}
              placeholder="The v feels too wide beside i."
              autoComplete="off"
            />
          </label>
        </div>
        <label className="suggestion-prompt">
          <span>Text to share</span>
          <textarea
            rows={3}
            ref={copyField}
            value={prompt}
            readOnly
            aria-label="Suggestion text to share"
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
        <div className="suggestion-actions">
          <button type="submit" disabled={!ready}>
            Copy suggestion
          </button>
          <span>Copying saves the suggestion to your clipboard.</span>
        </div>
        {status && <p role="status">{status}</p>}
      </form>
    </details>
  )
}
