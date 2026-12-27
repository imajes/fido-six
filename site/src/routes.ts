import { D } from "./type"

// New links use words. Also accept the original numbered bookmarks.
export const stories = ["89", "86", "87", "88"].map((id) => D.chapters.findIndex((chapter) => chapter.id === id))
export const messageTitles = [
  "Porch light",
  "Flight",
  "Home",
  "Train",
  "Temperature",
  "Wednesday",
  "Two stops",
  "Meeting",
  "Umbrella",
]
export const messageOrder = [1, 5, 3, 0, 2, 4, 7, 8, 6]
const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-")
export const storyHref = (i: number) => "#read/" + slug(D.chapters[i].title)
export const messageHref = (i: number) => "#read/messages/" + slug(messageTitles[i])
export function readingPath(path: string) {
  const [, part = "", leaf = ""] = path.split("/")
  if (part === "messages" || part === "85") {
    const index = messageTitles.findIndex((name, i) => slug(name) === leaf || String(i + 1) === leaf)
    return { mode: "messages", index: index < 0 ? messageOrder[0] : index, leaf }
  }
  if (part === "night" || part === "93") return { mode: "night", index: 0, leaf }
  const index = D.chapters.findIndex((s) => s.id === part || slug(s.title) === part)
  return { mode: "stories", index: index < 0 ? stories[0] : index, leaf }
}
