import { useState } from "react"
import { D, intensity } from "./type"
import { wordCrop } from "./word-detail"
import { composeReading } from "./layout"
import { BookScreen } from "./flow"
import { MenuRow } from "./elements"
import type { ReactNode } from "react"
import essay from "../About.md"
import { Sample } from "./contextual-specimen"

type Ink = { cells: number[]; width: number }

function Word({ sample, label, columns }: { sample: Ink; label: string; columns: number }) {
  const { cells, width } = sample
  return (
    <svg aria-label={label} role="img" viewBox={`0 0 ${columns} 8`}>
      {cells.map((value, i) =>
        value ? (
          <circle
            key={i}
            cx={Math.floor((columns - width) / 2) + (i % 64) + 0.5}
            cy={Math.floor(i / 64) + 1}
            r=".413"
            fill={intensity("#f9f5e7", value)}
          />
        ) : null,
      )}
    </svg>
  )
}

// The middle row is the spacing experiment. Keep every dot in Tom Thumb,
// taking only the empty fourth column out of each letter's advance.
export function tightWord(word: string): Ink {
  const { cells } = wordCrop("TT", word)
  const next = cells.map(() => 0)
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) continue
    const x = i % 64
    if (x % 4 === 3) throw Error("The spacing example would cut through a letter")
    next[i - Math.floor(x / 4)] = cells[i]
  }
  return { cells: next, width: 3 * word.length }
}

function ThreeWords({ caption }: { caption: ReactNode }) {
  return (
    <figure className="essay-proof">
      <div className="essay-comparison">
        {["Tom Thumb", "One column off", "Fido Six"].map((label, i) => (
          <div className="essay-line" key={label}>
            <span>{label}</span>
            {["wig", "bead"].map((word, n) => (
              <Word
                key={word}
                columns={n ? 18 : 14}
                label={label + " · " + word}
                sample={i === 1 ? tightWord(word) : wordCrop(i === 0 ? "TT" : "I", word)}
              />
            ))}
          </div>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function coffee(light: number): Ink {
  const word = "coffee"
  const sample = wordCrop("I", word)
  const row = composeReading("I", word).pages[0][0]
  let x = 0
  for (const [i, char] of Array.from(word).entries()) {
    if (row.shifts.includes(i)) x--
    if (row.opens.includes(i)) x++
    if (char === "f") sample.cells[4 * 64 + x] = light
    x += D.fonts.I[char][0]
  }
  return sample
}

function Coffee({ caption }: { caption: ReactNode }) {
  const [level, set] = useState(1)
  return (
    <figure className="essay-proof essay-coffee">
      <div>
        <Word
          columns={26}
          sample={coffee(level)}
          label={"coffee · " + ["no foot", "faint foot", "", "bright foot"][level]}
        />
      </div>
      <figcaption>
        <span>{caption}</span>
        <MenuRow
          label="Light at the foot of each f"
          selected={level}
          onSelect={set}
          items={[
            [0, "Off"],
            [1, "Faint"],
            [3, "Full"],
          ]}
        />
      </figcaption>
    </figure>
  )
}

// Backticks in the essay set short examples using the reader's own spacing and light.
function InlineWord({ word }: { word: string }) {
  if (!/^[A-Za-z]{1,10}$/.test(word)) return <code>{word}</code>
  const sample = wordCrop("I", word)
  return (
    <span className="essay-inline" style={{ width: sample.width * 0.17 + "em" }}>
      <Word sample={sample} label={word} columns={sample.width} />
    </span>
  )
}

function inline(text: string) {
  return text
    .split(/(\x60[^\x60]+\x60|\*[^*]+\*|\[[^\]]+\]\((?:https:\/\/|#|\.\/notices\.txt)[^\s)]*\))/g)
    .map((part, i) => {
      if (i % 2 === 0) return part
      if (part.startsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>
      if (part.startsWith("[")) {
        const cut = part.indexOf("](")
        return (
          <a key={i} href={part.slice(cut + 2, -1)} rel="noreferrer">
            {part.slice(1, cut)}
          </a>
        )
      }
      return <InlineWord key={i} word={part.slice(1, -1)} />
    })
}

// Crop to the lit bounds so the cap spans exactly two lines, including a narrow I.
function Initial({ letter }: { letter: string }) {
  const dots = wordCrop("I", letter).cells.flatMap((level, i) =>
    level ? [{ x: i % 64, y: Math.floor(i / 64), level }] : [],
  )
  const xs = dots.map((d) => d.x),
    ys = dots.map((d) => d.y)
  const x = Math.min(...xs),
    y = Math.min(...ys)
  const w = Math.max(...xs) - x + 1,
    h = Math.max(...ys) - y + 1
  return (
    <span className="essay-cap" style={{ aspectRatio: w / h }}>
      {letter}
      <svg aria-hidden="true" viewBox={[x, y, w, h].join(" ")}>
        {dots.map((d) => (
          <circle
            key={d.y * 64 + d.x}
            cx={d.x + 0.5}
            cy={d.y + 0.5}
            r=".425"
            fill="currentColor"
            opacity={d.level / 3}
          />
        ))}
      </svg>
    </span>
  )
}

function paragraphs(source: string, narrative = false) {
  const blocks = source.trim().split(/\r?\n\s*\r?\n/)
  const result: ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    if (block === "---") result.push(<hr key={i} />)
    else if (block.startsWith("> ")) result.push(<blockquote key={i}>{inline(block.slice(2))}</blockquote>)
    else if (block.startsWith("<!--")) {
      if (
        ![
          "<!-- wig and bead -->",
          "<!-- coffee -->",
          "<!-- Home display -->",
          "<!-- rerun -->",
          "<!-- baseline -->",
        ].includes(block)
      )
        continue
      const caption = inline(blocks[++i] ?? "")
      if (block === "<!-- wig and bead -->") result.push(<ThreeWords key={i} caption={caption} />)
      else if (block === "<!-- coffee -->") result.push(<Coffee key={i} caption={caption} />)
      else if (block === "<!-- Home display -->")
        result.push(
          <figure key={i} className="essay-home">
            <BookScreen face="I" text={D.messages[2]} graded show />
            <figcaption>{caption}</figcaption>
          </figure>,
        )
      else
        result.push(
          <figure key={i} className="essay-context">
            <div>
              {block === "<!-- rerun -->" ? (
                <Sample text="rerun" />
              ) : (
                <>
                  <Sample text="game kicks off at noon" />
                  <Sample text="game kicks off Friday at noon" />
                </>
              )}
            </div>
            <figcaption>{caption}</figcaption>
          </figure>,
        )
    } else if (narrative && (i === 0 || blocks[i - 1] === "---") && /^[A-Z]/.test(block)) {
      result.push(
        <p key={i}>
          <Initial letter={block[0]} />
          {inline(block.slice(1))}
        </p>,
      )
    } else result.push(<p key={i}>{inline(block)}</p>)
  }
  return result
}

export function About() {
  const [story, ...sections] = essay.trim().split(/^## /m)
  const [title, date, ...body] = story.split(/\r?\n\s*\r?\n/)
  return (
    <article className="wrap type-story" aria-labelledby="about-heading" id="about">
      <header>
        <div className="kicker">About Fido Six</div>
        <h1 id="about-heading">{inline(title.replace(/^# /, ""))}</h1>
        <p className="essay-date">{date}</p>
      </header>
      {paragraphs(body.join("\n\n"), true)}
      {sections.map((section) => {
        const [heading, ...rest] = section.split(/\r?\n/)
        return (
          <section key={heading} className={heading === "Colophon" ? "essay-colophon" : "essay-credit"}>
            <h2>{heading}</h2>
            {paragraphs(rest.join("\n"))}
          </section>
        )
      })}
    </article>
  )
}
