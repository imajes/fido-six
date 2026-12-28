import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  ArrowDownRight,
  Download,
  Grid3X3,
  PanelLeft,
  Play,
  RectangleHorizontal,
  RotateCcw,
  SkipForward,
  Type,
} from "lucide-react"
import { DotWordmark } from "./elements"
import { filmUsage, track, type FilmFailure } from "./analytics"
import { filmFinished, leavesFilm, startFilm } from "./film-playback"

const film = "./fido-six-128.mp4"
const poster = "./fido-six-128.webp"
const seen = "fido-six:film-128:finished"
type View = "film" | "links" | "ready" | "unavailable"

type InlineVideo = HTMLVideoElement & {
  webkitDisplayingFullscreen?: boolean
  webkitExitFullscreen?: () => void
}

function initialView(): View {
  if (typeof window === "undefined") return "film"
  if (leavesFilm(window.location.hash)) return "links"
  try {
    if (window.sessionStorage.getItem(seen) === "yes") return "links"
  } catch {
    /* The controls also work without storage. */
  }
  const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  return dataSaver || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "film"
}

export function FilmActions() {
  return (
    <nav className="film-actions" aria-label="Explore Fido Six">
      <a href="#try">
        <Type aria-hidden="true" />
        <span>
          <b>Try your text</b>
          <small>See how your words read on a display</small>
        </span>
        <ArrowDownRight aria-hidden="true" />
      </a>
      <a id="kit-film" href="./fido-six.zip" download>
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
          <small>All 95 characters and their contextual forms</small>
        </span>
        <ArrowDownRight aria-hidden="true" />
      </a>
    </nav>
  )
}

export function FilmIntro({ firstVisit = true }: { firstVisit?: boolean }) {
  const [view, setView] = useState<View>(() => (firstVisit ? initialView() : "links"))
  const [wide, setWide] = useState(true)
  const theater = view === "film" && wide
  const player = useRef<InlineVideo>(null)
  const controls = useRef<HTMLElement>(null)
  const focusNext = useRef(false)
  const replay = useRef(false)
  const measure = useRef(filmUsage("autoplay"))
  const reveal = useRef(false)
  const closing = useRef(false)

  // When someone changes the size from below the film, keep the whole
  // picture in view. Never pull a visitor back from another section.
  useLayoutEffect(() => {
    if (!reveal.current) return
    reveal.current = false
    const figure = controls.current
    if (!figure) return
    const { top, bottom } = figure.getBoundingClientRect()
    if (top >= 0 && bottom <= window.innerHeight) return
    if (bottom + window.scrollY <= window.innerHeight) window.scrollTo(0, 0)
    else figure.scrollIntoView({ block: "nearest" })
  }, [view, theater])

  function changeSize(wide: boolean) {
    reveal.current = true
    setWide(wide)
  }

  useEffect(() => {
    if (!theater) return
    const leave = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.fullscreenElement) return
      const frame = controls.current?.getBoundingClientRect()
      if (frame && frame.bottom > 0 && frame.top < window.innerHeight) changeSize(false)
    }
    window.addEventListener("keydown", leave)
    return () => window.removeEventListener("keydown", leave)
  }, [theater])

  function finish(next: Exclude<View, "film">, navigating = false) {
    if (closing.current) return
    closing.current = true
    const video = player.current
    if (video && document.fullscreenElement === video) void document.exitFullscreen().catch(() => {})
    else if (video?.webkitDisplayingFullscreen) {
      try {
        video.webkitExitFullscreen?.()
      } catch {
        /* Native playback may already be closing. Still restore the page. */
      }
    }
    const active = document.activeElement
    focusNext.current = !navigating && !!active && !!controls.current?.contains(active)
    if (next === "links") {
      try {
        window.sessionStorage.setItem(seen, "yes")
      } catch {
        /* The controls also work without storage. */
      }
    }
    setView(next)
  }
  function unavailable(reason: FilmFailure, fallback: "ready" | "unavailable") {
    if (closing.current) return
    track.filmFailure(reason)
    finish(fallback)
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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (explicit) video.focus({ preventScroll: true })
    const cancelStart = startFilm(video, (reason) => {
      const failure = reason === "blocked" ? (explicit ? "playback_error" : "autoplay_blocked") : reason
      unavailable(failure, explicit ? "unavailable" : "ready")
    })
    const checkEnd = () => {
      if (filmFinished(video)) {
        measure.current(video, "complete")
        finish("links")
      }
    }
    const onAnchor = () => {
      if (leavesFilm(window.location.hash)) finish("links", true)
    }
    const onMotion = () => {
      if (reduced.matches) finish("ready")
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            if (
              !entry.isIntersecting &&
              entry.boundingClientRect.bottom <= 0 &&
              !document.fullscreenElement &&
              !video.webkitDisplayingFullscreen
            )
              finish("links", true)
          })
    observer?.observe(video)
    const checkpoints = ["ended", "timeupdate", "pause", "seeked", "webkitendfullscreen"]
    for (const event of checkpoints) video.addEventListener(event, checkEnd)
    document.addEventListener("fullscreenchange", checkEnd)
    document.addEventListener("visibilitychange", checkEnd)
    window.addEventListener("hashchange", onAnchor)
    reduced.addEventListener("change", onMotion)
    return () => {
      cancelStart()
      observer?.disconnect()
      for (const event of checkpoints) video.removeEventListener(event, checkEnd)
      document.removeEventListener("fullscreenchange", checkEnd)
      document.removeEventListener("visibilitychange", checkEnd)
      window.removeEventListener("hashchange", onAnchor)
      reduced.removeEventListener("change", onMotion)
      video.pause()
    }
  }, [view])
  return (
    <section className="wrap film-intro" data-theater={theater || undefined} aria-label="Fido Six introduction">
      <div className="film-byline">
        <div className="kicker">
          <i className="mark-dot" />A bitmap typeface for Pixlet
        </div>
        <h1 aria-label="Fido Six">
          <DotWordmark />
        </h1>
        <p>I only meant to slow down the news on my Tidbyt.</p>
        <p className="film-purpose">
          I wanted time to finish a sentence. Then I started borrowing space from the i to give the w room to breathe. I
          lined the letters up, let the g dip between lines, and spent an absurd amount of time on one dim dot at the
          foot of an f.
        </p>
        <p className="film-purpose">Somewhere along the way, a few hacks turned into a typeface.</p>
        <a href="#about" className="film-author">
          How I made Fido Six · imajes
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
              onPlaying={(event) => measure.current(event.currentTarget, "playing")}
              onTimeUpdate={(event) => measure.current(event.currentTarget, "progress")}
              onError={() => unavailable("playback_error", "unavailable")}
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
                How I made Fido Six <span className="film-duration">· 0:59</span>
              </>
            )}
          </span>
          {view === "film" ? (
            <div className="film-controls">
              <button
                type="button"
                className="film-size"
                aria-label={theater ? "Exit theater mode" : "Theater mode"}
                title={theater ? "Exit theater mode (Esc)" : "Theater mode"}
                onClick={() => changeSize(!theater)}
              >
                {theater ? (
                  <PanelLeft size={17} aria-hidden="true" />
                ) : (
                  <RectangleHorizontal size={17} aria-hidden="true" />
                )}
                <span>{theater ? "Exit theater" : "Theater mode"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  reveal.current = true
                  if (player.current) measure.current(player.current, "skip")
                  player.current?.pause()
                  finish("links")
                }}
              >
                Skip film <SkipForward size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                closing.current = false
                replay.current = true
                measure.current = filmUsage(view === "links" ? "replay" : "play")
                changeSize(true)
                setView("film")
              }}
            >
              {view === "links" ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {view === "links" ? "Replay film" : "Play film"}
            </button>
          )}
        </figcaption>
      </figure>
    </section>
  )
}
