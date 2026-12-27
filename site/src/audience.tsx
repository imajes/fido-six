import { useLayoutEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { Appearance, Wordmark } from "./elements"
import { D } from "./type"
import { ReleaseHome } from "./release"
import { RepositoryLink } from "./repository-link"
import { Story, Messages, Night } from "./flow"

export function ReaderRoom({ path }: { path: string }) {
  const [, part = "", leaf = ""] = path.split("/")
  const reading = path === "#read" || path.startsWith("#read/")
  const index = Math.max(
    0,
    D.chapters.findIndex((s) => s.id === part),
  )
  const mode = part === "85" ? "messages" : part === "93" ? "night" : "stories"
  return (
    <>
      <header className="head">
        <div className="wrap line-head">
          <Wordmark />
          <nav className="release-nav" aria-label="Fido Six">
            <a href="#try">Try your text</a>
            <a href="#specimen">Specimen</a>
            <a href="#read/86" aria-current={reading ? "page" : undefined}>
              Reading room
            </a>
            <a href="#pixlet">Get the font</a>
          </nav>
          <RepositoryLink />
          <Appearance />
        </div>
      </header>
      {reading ? (
        <main className="wrap reading-room audience" data-room={mode}>
          <header className="reading-head">
            <h1>Reading room</h1>
            <nav aria-label="Reading room">
              {[
                ["stories", "86", "Stories"],
                ["messages", "85", "Messages"],
                ["night", "93", "Night"],
              ].map(([key, id, label]) => (
                <a key={id} href={"#read/" + id} aria-current={mode === key ? "page" : undefined}>
                  {label}
                </a>
              ))}
            </nav>
          </header>
          {mode === "messages" ? (
            <Messages leaf={leaf} />
          ) : mode === "night" ? (
            <Night leaf={leaf} />
          ) : (
            <Story
              index={index}
              leaf={leaf}
              go={(i) => {
                location.hash = "read/" + D.chapters[i].id
              }}
            />
          )}
        </main>
      ) : (
        <ReleaseHome />
      )}
      <footer>
        <div className="wrap colophon">
          <span>Fido Six · Drawn for 64 × 32 displays</span>
          <RepositoryLink label="View on GitHub" />
          <a href="./notices.txt">Credits &amp; licenses</a>
        </div>
      </footer>
    </>
  )
}
function App() {
  const [path, set] = useState(location.hash)
  useLayoutEffect(() => {
    const navigate = () => {
      set(location.hash)
      if (!["#try", "#pixlet", "#specimen"].includes(location.hash)) window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])
  useLayoutEffect(() => {
    const id = path.slice(1)
    if (id === "try" || id === "pixlet" || id === "specimen") document.getElementById(id)?.scrollIntoView()
    document.title = (path.startsWith("#read") ? "Reading room · " : "") + "Fido Six"
  }, [path])
  return <ReaderRoom path={path} />
}
if (typeof document !== "undefined") createRoot(document.getElementById("root")!).render(<App />)
