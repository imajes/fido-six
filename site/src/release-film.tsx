import { useEffect, useRef, useState } from "react"
import { ArrowDownRight, ArrowUpRight, Download, Grid3X3, RotateCcw, SkipForward, Type } from "lucide-react"
import { DotWordmark } from "./elements"

const film = "./fido-six-128.mp4"
const poster = "./fido-six-128.webp"
const seen = "fido-six:film-128:finished"
type View = "film" | "links" | "unavailable"

function initialView(): View {
  if (typeof window === "undefined") return "film"
  if (["#try", "#pixlet", "#specimen"].includes(window.location.hash)) return "links"
  try {
    return window.sessionStorage.getItem(seen) === "yes" ? "links" : "film"
  } catch {
    return "film"
  }
}

export function FilmActions() {
  return (
    <nav className="film-actions" aria-label="Explore Fido Six">
      <a href="#try">
        <Type aria-hidden="true" />
        <span>
          <b>Try your text</b>
          <small>Compare it with Tom Thumb</small>
        </span>
        <ArrowDownRight aria-hidden="true" />
      </a>
      <a href="./fido-six.zip" download>
        <Download aria-hidden="true" />
        <span>
          <b>Download the font</b>
          <small>Pixlet app, source and BDF files</small>
        </span>
        <span className="film-file">ZIP</span>
      </a>
      <a href="#specimen">
        <Grid3X3 aria-hidden="true" />
        <span>
          <b>Explore the specimen</b>
          <small>Inspect all 95 characters</small>
        </span>
        <ArrowDownRight aria-hidden="true" />
      </a>
    </nav>
  )
}

export function FilmIntro() {
  const [view, setView] = useState<View>(initialView)
  const player = useRef<HTMLVideoElement>(null)
  const controls = useRef<HTMLElement>(null)
  const focusNext = useRef(false)
  const replay = useRef(false)
  function finish(next: View) {
    const active = document.activeElement
    focusNext.current = !!active && !!controls.current?.contains(active)
    if (next === "links") {
      try {
        window.sessionStorage.setItem(seen, "yes")
      } catch {
        /* The controls also work without storage. */
      }
    }
    setView(next)
  }
  useEffect(() => {
    if (view !== "film") {
      if (focusNext.current)
        controls.current?.querySelector<HTMLAnchorElement>(".film-actions a")?.focus({ preventScroll: true })
      focusNext.current = false
      return
    }
    const video = player.current
    if (!video) return
    const explicit = replay.current
    replay.current = false
    const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (explicit) video.focus({ preventScroll: true })
    if (explicit || (!reduced.matches && !dataSaver)) {
      // Browsers that decline silent autoplay still expose the poster and native play controls.
      video.muted = true
      void video.play().catch(() => {})
    }
    const onAnchor = () => {
      if (["#try", "#pixlet", "#specimen"].includes(window.location.hash)) video.pause()
    }
    const onMotion = () => {
      if (reduced.matches) video.pause()
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting && !document.fullscreenElement) video.pause()
          })
    observer?.observe(video)
    window.addEventListener("hashchange", onAnchor)
    reduced.addEventListener("change", onMotion)
    return () => {
      observer?.disconnect()
      window.removeEventListener("hashchange", onAnchor)
      reduced.removeEventListener("change", onMotion)
      video.pause()
    }
  }, [view])
  return (
    <section className="wrap film-intro" aria-label="Fido Six introduction">
      <div className="film-byline">
        <div className="kicker">
          <i className="mark-dot" />A bitmap typeface for Pixlet
        </div>
        <h1 aria-label="Fido Six">
          <DotWordmark />
        </h1>
        <p>I wanted to finish a sentence before it scrolled off my Tidbyt.</p>
        <a className="film-author" href="https://github.com/imajes" rel="noreferrer">
          imajes on GitHub <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
      <figure className="film-player" ref={controls} aria-label="How I made Fido Six">
        <div className="film-stage">
          {view === "film" ? (
            <video
              key="128"
              ref={player}
              width={1920}
              height={1080}
              playsInline
              muted
              controls
              preload="metadata"
              poster={poster}
              src={film}
              tabIndex={0}
              aria-label="How I made Fido Six, a silent film with on-screen text"
              aria-describedby="film-description"
              onEnded={() => finish("links")}
              onError={() => finish("unavailable")}
            >
              <a href={film}>Open the film</a>
            </video>
          ) : (
            <FilmActions />
          )}
        </div>
        <p id="film-description" hidden>
          I wanted more time to finish a sentence on my Tidbyt. In Tom Thumb, i and w each take four columns. In Fido
          Six, i takes two and w takes five. Watch the bakery story scroll on two displays at the same speed. Three
          pauses show 15 complete words in Fido Six and 10 in Tom Thumb. The r moves closer to F in Friday. Spare
          columns between words fill a line. In rerun, the second r gets a softer tip before u. The g in rug drops a row
          where the g in dog would touch the line below. A faint dot finishes the foot of f.
        </p>
        <figcaption>
          <span aria-live="polite">
            {view === "unavailable" ? (
              <a href={film}>Open the film as an MP4</a>
            ) : (
              <>
                <span className="film-id">#128</span> How I made Fido Six <span className="film-duration">· 0:59</span>
              </>
            )}
          </span>
          {view === "film" ? (
            <button
              type="button"
              onClick={() => {
                player.current?.pause()
                finish("links")
              }}
            >
              Skip film <SkipForward size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                replay.current = true
                setView("film")
              }}
            >
              <RotateCcw size={16} aria-hidden="true" /> Replay film
            </button>
          )}
        </figcaption>
      </figure>
    </section>
  )
}
