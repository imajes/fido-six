import assert from "node:assert/strict"
import { filmFinished, leavesFilm, startFilm } from "../src/film-playback.ts"

for (const hash of ["#about", "#pixlet/tronbyt", "#read", "#read/86", "#read/85/2", "#specimen/context", "#try", "#specimen", "#pixlet"])
  assert.equal(leavesFilm(hash), true, hash)
for (const hash of ["", "#home", "#reader"]) assert.equal(leavesFilm(hash), false, hash)

const frame = { duration: 59.4, currentTime: 59.4 - 1 / 30, ended: false, seeking: false }
assert(filmFinished(frame), "last decoded frame, no ended event")
assert(filmFinished({ ...frame, ended: true }))
assert(!filmFinished({ ...frame, seeking: true }))
for (const currentTime of [0, 20, 58.4, 59.3]) assert(!filmFinished({ ...frame, currentTime }))
for (const duration of [0, NaN, Infinity]) assert(!filmFinished({ ...frame, duration }))

// Exercise startup failures without a browser or a real media download.
const video = Object.assign(new EventTarget(), {
  muted: false,
  play: async () => {
    throw new DOMException("Autoplay blocked", "NotAllowedError")
  },
})
const fallbacks: string[] = []
function attempt() {
  return startFilm(video as unknown as HTMLVideoElement, (reason) => fallbacks.push(reason))
}
const cancel = attempt()
assert(video.muted)
await Promise.resolve()
assert.deepEqual(fallbacks, ["blocked"])
cancel()
const dispose = attempt()
dispose()
await Promise.resolve()
assert.equal(fallbacks.length, 1, "a stale play rejection must not replace a new view")

const cleanup = attempt()
video.dispatchEvent(new Event("playing"))
video.dispatchEvent(new Event("pause"))
await Promise.resolve()
assert.equal(fallbacks.length, 1, "a delayed rejection must not dismiss an intentional pause after playback starts")
cleanup()

video.play = async () => { throw new DOMException("Decoder unavailable", "NotSupportedError") }
const stop = attempt()
await Promise.resolve()
assert.deepEqual(fallbacks, ["blocked", "playback_error"])
stop()
