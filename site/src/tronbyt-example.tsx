import { useId, useMemo, useState } from "react"
import { useTesterActivity } from "./use-tester-activity"
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"
import { Matrix } from "./elements"
import { composeMessage } from "./message-layout"
import { blank, D, rendered, white } from "./type"
import { Button } from "./ui/button"
import { Textarea } from "./ui/textarea"

const limit = 200

function preview(text: string) {
  if (!text.trim()) return { error: "Enter a message to preview it." }
  if (text.length > limit) return { error: "Shorten the message to 200 characters." }
  const unsupported = /[^\x20-\x7e]/u.exec(text)
  if (unsupported) {
    const char = unsupported[0]
    if (/[“”‘’]/.test(char)) return { error: "Replace curly quotes with straight quotes." }
    if (/[–—]/.test(char)) return { error: "Replace the long dash with a hyphen." }
    if (/[\s\p{C}]/u.test(char)) return { error: `Use a regular space at position ${unsupported.index + 1}.` }
    return { error: `Replace “${char}” with a printable ASCII character.` }
  }
  const result = composeMessage("I", text)
  if (result.error) return { error: "A word is too wide for 64 columns. Shorten it or add a space." }
  return result
}

export function TronbytExample() {
  const id = useId()
  const [text, setText] = useState(D.example)
  const [screen, setScreen] = useState(1)
  const result = useMemo(() => preview(text), [text])
  const trackUse = useTesterActivity("tronbyt", text, !!result.error)
  const total = result.pages?.length ?? 0
  const change = (value: string, action?: "try_text" | "try_example") => {
    const next = value.replace(/[\r\n\t]+/g, " ")
    if (next !== text) trackUse(next.trim() ? action : undefined)
    setText(next)
    setScreen(1)
  }
  const message = total > 1 ? result.pages[screen - 1].map((line) => line.text).join(" ") : text
  return (
    <>
      <div className="kit-instructions tronbyt-editor">
        <h2>Add the app to Tronbyt</h2>
        <p>
          Unzip the kit and add <code>fido-six-127.star</code> as a custom app. The font is built in.
        </p>
        <p>
          Paste your message into <b>Text</b> in the app settings. For longer messages, set <b>Screen</b> to the number
          shown under the preview.
        </p>
        <div className="tronbyt-field">
          <div className="tronbyt-label">
            <label htmlFor={id}>Text</label>
            <span id={id + "-count"}>
              {text.length} / {limit}
            </span>
          </div>
          <Textarea
            id={id}
            value={text}
            rows={3}
            maxLength={limit}
            autoComplete="off"
            aria-invalid={!!result.error}
            aria-describedby={id + "-help " + id + "-count"}
            onChange={(event) => change(event.target.value, "try_text")}
          />
          <div id={id + "-help"} className="tronbyt-help">
            {result.error ? (
              <span role="alert">{result.error}</span>
            ) : (
              "Use printable ASCII. Each word must fit on one line."
            )}
          </div>
        </div>
        <div className="tronbyt-actions">
          <Button type="button" size="lg" variant="outline" onClick={() => change(D.chapters[3].text, "try_example")}>
            Try a longer message
          </Button>
          <Button type="button" size="lg" variant="ghost" onClick={() => change(D.example)}>
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>
      <figure className="kit-change tronbyt-preview">
        <Matrix
          grid={total ? rendered(result.grids[screen - 1], white, true) : blank()}
          label={total ? message : "Empty display"}
        />
        <figcaption className="tronbyt-screens">
          {total > 1 && (
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              aria-label="Previous screen"
              disabled={screen === 1}
              onClick={() => setScreen(screen - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
          )}
          <span role="status" aria-atomic="true">
            {total > 1 ? `Screen ${screen} of ${total}` : total ? "Fits on one screen" : "No preview"}
          </span>
          {total > 1 && (
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              aria-label="Next screen"
              disabled={screen === total}
              onClick={() => setScreen(screen + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          )}
        </figcaption>
      </figure>
    </>
  )
}
