import { useEffect, useRef, useState } from "react"
import { track, type CopySource } from "./analytics"
import { Check, Copy, Download } from "lucide-react"
import { D, rendered, white } from "./type"
import { Matrix, Toggle } from "./elements"
import { composeMessage } from "./message-layout"
import { TronbytExample } from "./tronbyt-example"
import { Button } from "./ui/button"
import { Suggestion } from "./suggestion"

export const kitPages = [
  ["#pixlet", "Use in your own app", "app"],
  ["#pixlet/tronbyt", "On Tronbyt", "tronbyt"],
  ["#pixlet/terminal", "In a terminal", "terminal"],
  ["#pixlet/bdf", "Using a BDF", "bdf"],
] as const

export const cliText = "Train to Uptown in 7 min"
export const cliCommand = [
  "pixlet render --output train.webp \\",
  "  fido-six-127.star \\",
  "  'message=" + cliText + "' screen=1",
].join("\n")
export const appText = cliText
export const downtown = "Train to Downtown in 4 min"
export const appCommand = "pixlet render --output next-train.webp next-train.star stop=Downtown minutes=4"
export const appCode = [
  "def main(config):",
  '    stop = config.get("stop", "Uptown")',
  '    minutes = config.get("minutes", "7")',
  '    message = "Train to %s in %s min" % (stop, minutes)',
  "    return render.Root(child = fido_text(message))",
].join("\n")

type CodeBlock = { label: string; source: string; kind: Exclude<CopySource, "suggestion"> }
function CopyBlock({ label, source, kind }: CodeBlock) {
  const [status, setStatus] = useState("")
  const code = useRef<HTMLElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      track.copy(kind, true)
      setStatus("Copied")
    } catch {
      track.copy(kind, false)
      const selection = window.getSelection()
      if (code.current && selection) {
        selection.selectAllChildren(code.current)
        setStatus("Selected. Use your copy shortcut.")
      } else setStatus("Select the code to copy it.")
    }
  }
  return (
    <div className="kit-code">
      <div>
        <span>{label}</span>
        <Button type="button" variant="ghost" size="sm" onClick={copy} aria-label={"Copy " + label}>
          {status === "Copied" ? <Check size={16} /> : <Copy size={15} />}
          <span role="status">{status || "Copy"}</span>
        </Button>
      </div>
      <pre>
        <code ref={code}>{source}</code>
      </pre>
    </div>
  )
}

export function bdfPositions(text: string, extra = 0) {
  let x = 0
  return Array.from(text, (char) => {
    const [advance, left, rows] = D.fonts.I[char]
    const glyph = { char, x, advance, left, rows }
    x += advance + extra
    return glyph
  })
}

function AdvanceDemo() {
  const [extra, setExtra] = useState(false)
  const glyphs = bdfPositions("wig", extra ? 1 : 0)
  const end = glyphs[2].x + glyphs[2].advance
  const start = (14 - end) / 2
  return (
    <figure className="advance-demo">
      <svg
        viewBox="0 0 378 218"
        role="img"
        aria-label={
          "The origins of w, i and g are " +
          glyphs.map((g) => g.x).join(", ") +
          ". The next letter starts at " +
          end +
          "."
        }
      >
        <g transform={"translate(" + (start * 24 + 21) + ",12)"}>
          {Array.from({ length: end }, (_, x) => (
            <g key={x} transform={"translate(" + x * 24 + ",0)"}>
              {extra && !glyphs.some((g) => x >= g.x && x < g.x + g.advance) && (
                <rect x="1" y="0" width="22" height="144" rx="3" fill="#f39979" opacity=".28" />
              )}
              {Array.from({ length: 6 }, (_, y) => (
                <circle key={y} cx="12" cy={y * 24 + 12} r="2.3" fill="#324048" />
              ))}
            </g>
          ))}
          {glyphs.map(({ char, x, advance, left, rows }) => (
            <g key={char} transform={"translate(" + x * 24 + ",0)"}>
              {rows.map((row, y) =>
                Array.from(row, (level, dx) =>
                  level === "." ? null : (
                    <circle key={y * 6 + dx} cx={(left + dx) * 24 + 12} cy={y * 24 + 12} r="9.4" fill="#f9f5e7" />
                  ),
                ),
              )}
              <path d={"M0 163v-8h" + (advance * 24 - 2)} fill="none" stroke="#91d3c2" strokeWidth="1.5" />
              <text x="0" y="188">
                {x}
              </text>
            </g>
          ))}
          <path d={"M" + end * 24 + " 163v-8"} stroke="#91d3c2" strokeWidth="1.5" />
          <text x={end * 24} y="188">
            {end}
          </text>
        </g>
      </svg>
      <figcaption aria-live="polite">
        {extra
          ? "The two extra columns push the g two pixels farther away."
          : "Each bracket covers the width the font gives that letter. The numbers mark where to start drawing."}
      </figcaption>
      <Toggle label="Add an extra column between letters" control="letter_spacing" checked={extra} onChange={setExtra} />
    </figure>
  )
}

function Output({ text, page = 0, label }: { text: string; page?: number; label: string }) {
  const result = composeMessage("I", text)
  const last = (result.pages?.length ?? 1) - 1
  const current = Math.min(last, page)
  return (
    <figure className="release-example" aria-live="polite">
      {result.error ? (
        <div className="reading-error">{result.error}</div>
      ) : (
        <Matrix grid={rendered(result.grids[current], white, true)} label={text} />
      )}
      <figcaption>
        {label}
        {!result.error && " · 64 × 32 · Screen " + (current + 1) + " of " + (last + 1)}
      </figcaption>
    </figure>
  )
}

function Terminal() {
  return (
    <>
      <div className="kit-instructions">
        <h2>Render a message</h2>
        <p>
          With{" "}
          <a href="https://github.com/tronbyt/pixlet" rel="noreferrer">
            Pixlet
          </a>{" "}
          installed, open a terminal in the unzipped folder. This writes a 64 × 32 image called <code>train.webp</code>.
        </p>
        <CopyBlock label="Terminal command" kind="terminal" source={cliCommand} />
        <p>
          Replace the sentence inside the quotes. Leave the spaces in. If your message fills two screens, change{" "}
          <code>screen=1</code> to <code>screen=2</code> for the second one.
        </p>
      </div>
      <Output text={cliText} label="train.webp" />
    </>
  )
}

function AppExample() {
  const [updated, setUpdated] = useState(false)
  return (
    <>
      <div className="kit-instructions">
        <h2>A train notice in five lines</h2>
        <p>
          Unzip the kit and copy <code>fido-six-127.star</code> to <code>next-train.star</code>. Keep the tables and
          helpers. Replace only the last function, <code>main</code>.
        </p>
        <CopyBlock label="Pixlet example" kind="pixlet_example" source={appCode} />
        <p>
          <code>fido_text(message)</code> draws a full 64 × 32 display. Try a different stop and time with the command
          below.
        </p>
        <CopyBlock
          label="Run the edited app"
          kind="run_example"
          source={appCommand.replace(" next-train.star", " \\\n  next-train.star")}
        />
      </div>
      <div className="kit-change">
        <Output
          text={updated ? downtown : appText}
          label={updated ? "With the command-line values" : "With the defaults in main"}
        />
        <Toggle label="Try Downtown in 4 minutes" checked={updated} onChange={setUpdated} />
      </div>
    </>
  )
}

function Bitmap() {
  return (
    <>
      <div className="kit-instructions">
        <h2>Where does the next letter go?</h2>
        <p>
          If your display reads BDF files, start with <code>fido-six-127-1bit.bdf</code>. Choose{" "}
          <code>fido-six-127-2bit.bdf</code> for four levels of light if your reader supports two-bit BDF 2.3.
        </p>
        <p>
          A BDF reader uses each letter’s <b>advance</b>, called <code>DWIDTH</code>. It already includes the space
          after the ink. In <i>wig</i>, the w takes five columns, the i two and the g four.
        </p>
        <p>
          If you place the dots yourself, start at zero and add each advance. The next letter starts at 11. Try adding
          one extra column and watch the word spread out.
        </p>
        <p className="micro">
          BDF gives you fixed letters. The Pixlet app also adjusts pairs, chooses the r in context and lets tails drop
          when there’s room.
        </p>
      </div>
      <AdvanceDemo />
    </>
  )
}

export function DownloadKit({ path = "#pixlet" }: { path?: string }) {
  const index = Math.max(
    0,
    kitPages.findIndex(([url]) => url === path),
  )
  const View = [AppExample, TronbytExample, Terminal, Bitmap][index]
  useEffect(() => {
    track.setup(kitPages[index][2])
  }, [index])
  return (
    <section className="wrap download-guide" id="pixlet" aria-labelledby="kit-title">
      <header className="kit-head">
        <div>
          <div className="kicker">95 printable characters · Six rows</div>
          <h1 id="kit-title">Use Fido Six in Pixlet</h1>
          <p>Type one space between words. Fido Six handles the kerning, word spacing and line breaks.</p>
        </div>
        <div className="release-links">
          <Button asChild size="lg" className="release-download">
            <a id="kit-guide" href="./fido-six.zip" download>
              <Download size={20} /> Download the Pixlet kit
            </a>
          </Button>
          <span>Pixlet app, source and two BDF files</span>
        </div>
      </header>
      <nav aria-label="Ways to use Fido Six">
        {kitPages.map(([url, name], n) => (
          <a key={url} href={url} aria-current={n === index ? "page" : undefined}>
            {name}
          </a>
        ))}
      </nav>
      <div className="kit-example">
        <View />
      </div>
      {index === 0 && (
        <section className="kit-existing">
          <h2>Already have a Pixlet app?</h2>
          <p>
            Keep your own <code>main</code> and settings. In the downloaded <code>fido-six-127.star</code>, copy the
            font tables and functions from <code>FACE =</code> through the end of <code>fido_text</code>. Paste them
            below your app’s imports. Keep the license comments with them.
          </p>
          <p>
            Make sure your app loads <code>render.star</code> once. Pass your existing message to <code>fido_text</code>{" "}
            where you build the screen.
          </p>
          <CopyBlock label="Inside your main function" kind="integration" source="return render.Root(child = fido_text(message))" />
          <p>
            Use an ordinary string of up to 200 printable ASCII characters. For the second screen of a longer message,
            use <code>fido_text(message, 2)</code>. The renderer fills the 64 × 32 panel.
          </p>
        </section>
      )}
      <div className="kit-fine">
        <p>
          Fido Six by imajes · <a href="./notices.txt">OFL 1.1 font and MIT Pixlet code</a>
        </p>
        <Suggestion />
      </div>
    </section>
  )
}
