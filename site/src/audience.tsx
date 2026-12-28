import { useLayoutEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { startAnalytics, track, trackSection } from "./analytics"
import { Appearance, Wordmark } from "./elements"
import { FilmIntro } from "./release-film"
import { Tester } from "./release"
import { DownloadKit } from "./download"
import { ReaderSpecimen, specimenLetter } from "./reader-specimen"
import { RepositoryLink } from "./repository-link"
import { Story, Messages, Night } from "./flow"
import { About } from "./about"
import { readingPath, storyHref } from "./routes"

const nav = [
  ["#read", "Reading room"],
  ["#try", "Try your text"],
  ["#specimen", "Specimen"],
  ["#pixlet", "Get the font"],
  ["#about", "About"],
] as const

function ReadingSection({ path, home }: { path: string; home: boolean }) {
  const { mode, index, leaf } = readingPath(path)
  const Heading = home ? "h2" : "h1"
  return (
    <section className="wrap reading-room audience" data-room={mode} aria-labelledby="reading-title">
      <header className="reading-head">
        <Heading id="reading-title">Reading room</Heading>
        <nav aria-label="Reading room">
          {[
            ["stories", "#read", "Stories"],
            ["messages", "#read/messages", "Messages"],
            ["night", "#read/night", "Night"],
          ].map(([key, href, label]) => (
            <a key={key} href={href} aria-current={mode === key ? "page" : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>
      {mode === "messages" ? (
        <Messages index={index} />
      ) : mode === "night" ? (
        <Night leaf={leaf} />
      ) : (
        <Story
          index={index}
          leaf={leaf}
          go={(i) => {
            location.hash = storyHref(i)
          }}
        />
      )}
    </section>
  )
}

const pageFor = (path: string) => nav.find(([href]) => path === href || path.startsWith(href + "/"))

export function ReaderRoom({ path, firstVisit = true }: { path: string; firstVisit?: boolean }) {
  const page = pageFor(path)?.[0]
  return (
    <>
      <header className="head">
        <div className="wrap line-head">
          <Wordmark />
          <nav className="release-nav" aria-label="Fido Six">
            {nav.map(([href, label]) => (
              <a key={href} href={href} aria-current={page === href ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <RepositoryLink position="header" />
          <Appearance />
        </div>
      </header>
      <main className="release-home" id="main">
        {!page && <FilmIntro firstVisit={firstVisit} />}
        {(!page || page === "#read") && <ReadingSection path={path} home={!page} />}
        {page === "#try" && <Tester />}
        {page === "#specimen" && <ReaderSpecimen key={path} initial={specimenLetter(path)} />}
        {page === "#pixlet" && <DownloadKit path={path} />}
        {page === "#about" && <About />}
      </main>
      <footer>
        <div className="wrap colophon">
          <span>Fido Six · Drawn for 64 × 32 displays</span>
          <RepositoryLink position="footer" label="View on GitHub" />
          <a href="./notices.txt">Credits &amp; licenses</a>
        </div>
      </footer>
    </>
  )
}

function App() {
  const [route, set] = useState(() => ({ path: location.hash, firstVisit: true }))
  const page = pageFor(route.path)
  useLayoutEffect(() => {
    const navigate = () => set({ path: location.hash, firstVisit: false })
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])
  useLayoutEffect(() => {
    document.title = (page ? page[1] + " · " : "") + "Fido Six"
    if (route.path === "#specimen/context") {
      track.context()
      const heading = document.getElementById("contextual-forms")
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView({ block: "start" })
    } else window.scrollTo(0, 0)
  }, [route])
  useLayoutEffect(() => {
    // GA4's automatic history tracking ignores fragment-only navigation.
    if (!route.firstVisit) trackSection(page)
  }, [page])
  return <ReaderRoom {...route} />
}
if (typeof document !== "undefined") {
  createRoot(document.getElementById("root")!).render(<App />)
  startAnalytics(window)
}
