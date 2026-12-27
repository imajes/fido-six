import { useState } from "react"
import { D, intensity } from "./type"
import { wordCrop } from "./word-detail"
import { composeReading } from "./layout"
import { BookScreen } from "./flow"
import { MenuRow } from "./elements"
import credit from "./thanks.json"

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

function ThreeWords() {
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
      <figcaption>
        The middle row is my experiment. I took the space out after each letter. Look at what happens between the b and
        the e.
      </figcaption>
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

function Coffee() {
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
        <span>
          Just the foot of each <i>f</i> changes.
        </span>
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

export function About() {
  return (
    <article className="wrap type-story" aria-labelledby="about-heading" id="about">
      <header>
        <div className="kicker">About Fido Six</div>
        <h1 id="about-heading">
          The <i>i</i> in <i>wig</i>
        </h1>
        <p className="essay-date">
          By imajes <span>·</span> December 2026
        </p>
      </header>
      <p>
        I have a Tidbyt on my desk. It’s called fido and it runs Tronbyt. Quite a lot of what I have on there is for the
        very good reason that it looks pretty. I can happily watch a little pixelated log burn for ages.
      </p>
      <p>I’d quite like to be able to finish reading a sentence of the news, though.</p>
      <p>My plan was to slow the scroll down a bit. That was pretty much the extent of the plan.</p>
      <p>
        Then I got stuck on the <i>i</i> in <i>wig</i>.
      </p>
      <p>
        In Tom Thumb, the <i>i</i> gets just as much room as the <i>w</i>. Four columns apiece. One of those columns is
        the space after the letter, which, when you’ve only got 64 to play with, seems quite an extravagance. I wondered
        how much of it I could get away with losing.
      </p>
      <ThreeWords />
      <p>
        Well, that depends on the letter. It also depends on what’s next to it. I could take two columns back from the{" "}
        <i>i</i> and give one to the <i>w</i>. I liked the wider <i>w</i>, and <i>wig</i> was still a column shorter.
      </p>
      <p>
        I kept asking to see the word <i>balcony</i>. You can spend ages looking at an enormous drawing of a letter on a
        Mac and be quite pleased with it. Put it on the display between two other letters and it sticks out like a sore
        thumb.
      </p>
      <p>
        By Christmas I had a webcam pointed at the thing, bits of tape on the desk so I could line it all up again, and
        at one point all the lights in the room turned off. I was curious how much of a difference it would make if I
        could turn a single dot down a bit.
      </p>
      <Coffee />
      <p>
        That little dot on the bottom left of the <i>f</i> took some explaining. It didn’t save any space. I just
        thought it made the letter look more like an <i>f</i>.
      </p>
      <p>
        Somewhere in all of this, a few hacks had turned into a typeface. I called it Fido Six. You’ve met fido. Six is
        how many rows I had to draw in.
      </p>
      <p>
        What I wanted was to glance over from my desk, pick up a line of text and find my way to the next one without
        having to stop and decipher it. Sometimes that meant giving a word a bit more room. Sometimes it meant leaving a
        whole line alone.
      </p>
      <figure className="essay-home">
        <BookScreen face="I" text={D.messages[2]} graded show />
        <figcaption>
          <a href="#read/messages/home">Read the same message in both faces</a>
        </figcaption>
      </figure>
      <p>
        I spent all that time trying to get another line onto the display. One of my favorite things to do with it is
        leave it blank.
      </p>
      <section className="essay-credit">
        <h2>{credit.title}</h2>
        <p>
          {credit.story} I still think Tom Thumb wins on <a href="#read/messages/two-stops">the late train</a>.
        </p>
        <p>{credit.thanks}</p>
        <p>
          <a href={credit.link} rel="noreferrer">
            Robey’s account of how Tom Thumb came to be
          </a>{" "}
          is well worth a read.
        </p>
      </section>
      <section className="essay-colophon">
        <h2>Colophon</h2>
        <p>
          Fido Six is a bitmap typeface by imajes for 64 × 32 LED displays. I worked with Codex on the drawings, the
          Pixlet renderer and the tools I used to compare them. The <a href="#specimen">specimen</a> shows all 95
          printable ASCII characters and <a href="#specimen/context">the letters that change in context</a>.
        </p>
        <p>
          The headings on this site are set in DM Serif Display and the text in Karla. The dots, including the lettering
          at the top of the page, are Fido Six.
        </p>
        <p>
          <a href="#pixlet">Get the font and example code</a> · <a href="./notices.txt">Credits and licenses</a>
        </p>
      </section>
    </article>
  )
}
