import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { filmUsage, startAnalytics, testerUsage, track } from "../src/analytics"

const scripts: HTMLScriptElement[] = []
function testBrowser(origin: string) {
  return {
    location: { origin },
    document: {
      createElement(name: string) {
        assert.equal(name, "script")
        return {}
      },
      head: { append: (script: HTMLScriptElement) => scripts.push(script) },
    },
  } as unknown as Parameters<typeof startAnalytics>[0]
}

for (const origin of ["http://localhost:8080", "https://fido-six.imaj.es.example.org", "http://fido-six.imaj.es"]) {
  const browser = testBrowser(origin)
  startAnalytics(browser)
  assert.equal(browser.dataLayer, undefined)
  assert.equal(scripts.length, 0)
}

const browser = testBrowser("https://fido-six.imaj.es")
startAnalytics(browser)
startAnalytics(browser)
assert.equal(scripts.length, 1)
assert.equal(scripts[0].async, true)
assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-SQB2YLF3EC")
const commands = browser.dataLayer!.map((args) => Array.from(args))
assert.deepEqual(commands.map(([name]) => name), ["consent", "js", "config"])
assert.equal(commands[0][2].ad_user_data, "denied")
assert.equal(commands[2][1], "G-SQB2YLF3EC")
assert.equal(commands[2][2].allow_google_signals, false)
assert.equal(commands[2][2].allow_ad_personalization_signals, false)

const html = readFileSync("index.html", "utf8")
const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)![1]
assert.match(policy, /script-src 'self' https:\/\/www\.googletagmanager\.com;/)
for (const directive of ["connect-src", "img-src"]) {
  const sources = policy.split("; ").find((rule) => rule.startsWith(directive + " "))!.split(" ")
  assert(sources.includes("https://*.google-analytics.com"))
}

const events: Array<[string, Record<string, string | number>]> = []
const report = (name: string, params: Record<string, string | number>) => {
  events.push([name, params])
}
for (const surface of ["comparison", "tronbyt"] as const) {
  const use = testerUsage(surface, report)
  use("try_text")
  use("try_text")
  use("try_example")
  use("try_example")
  use("unsupported_character")
  use("unsupported_character")
  use("word_too_wide")
  use("success")
  use("success")
  assert.deepEqual(events.splice(0), [
    ["try_text", { tester: surface }],
    ["try_example", { tester: surface }],
    ["preview_error", { tester: surface, reason: "unsupported_character" }],
    ["preview_error", { tester: surface, reason: "word_too_wide" }],
    ["preview_success", { tester: surface }],
  ])
}

// Exercise the actual event queue, without loading a network script.
assert.equal(typeof window, "undefined")
try {
  globalThis.window = testBrowser("https://preview.example.org")
  globalThis.window.gtag = () => assert.fail("preview emitted an event")
  track.setup("app")
  globalThis.window = browser
  track.setup("terminal")
  track.copy("terminal", true)
  track.copy("integration", false)
  track.copy("suggestion", true)
  track.copy("suggestion", false)
  track.compare("Flight")
  track.compare("Flight", "gate")
  track.calibrate()
  track.storyComplete("Sunday")
  track.glyph("r")
  track.glyph("invalid")
  track.context()
  track.option("crossbar", false)
  track.option("graded_light", true)
  track.filmFailure("autoplay_blocked")
  assert.deepEqual(browser.dataLayer!.slice(commands.length).map((args) => Array.from(args)), [
    ["event", "setup_view", { setup_method: "terminal" }],
    ["event", "code_copy", { copy_source: "terminal" }],
    ["event", "copy_failed", { copy_source: "integration" }],
    ["event", "suggestion_copy", { copy_source: "suggestion" }],
    ["event", "copy_failed", { copy_source: "suggestion" }],
    ["event", "comparison_open", { sample_name: "Flight" }],
    ["event", "comparison_detail", { sample_name: "Flight", detail: "gate" }],
    ["event", "display_calibrate", {}],
    ["event", "story_complete", { sample_name: "Sunday" }],
    ["event", "glyph_explore", { glyph: "U+0072" }],
    ["event", "contextual_forms_view", {}],
    ["event", "glyph_experiment", { control: "crossbar", state: "off" }],
    ["event", "render_option_change", { control: "graded_light", state: "on" }],
    ["event", "video_unavailable", { reason: "autoplay_blocked" }],
  ])
  browser.gtag = () => { throw Error("tag blocked") }
  assert.doesNotThrow(() => track.copy("integration", true))
} finally {
  Reflect.deleteProperty(globalThis, "window")
}

function timeline(...ranges: [number, number][]) {
  return {
    duration: 60,
    played: {
      length: ranges.length,
      start: (i: number) => ranges[i][0],
      end: (i: number) => ranges[i][1],
    },
  }
}
const summary = () => events.splice(0).map(([name, params]) => [name, params.play_method, params.video_percent])
const autoplay = filmUsage("autoplay", report)
autoplay(timeline(), "progress")
assert.deepEqual(summary(), [])
autoplay(timeline(), "playing")
autoplay(timeline([0, 7]), "progress")
autoplay(timeline([0, 7]), "playing")
autoplay(timeline([0, 7], [55, 60]), "complete")
assert.deepEqual(summary(), [
  ["video_start", "autoplay", 0],
  ["video_progress", "autoplay", 10],
])
const play = filmUsage("play", report)
play(timeline(), "playing")
play(timeline([0, 3]), "skip")
play(timeline([0, 60]), "complete")
assert.deepEqual(summary(), [["video_start", "play", 0], ["video_skip", "play", 5]])
const replay = filmUsage("replay", report)
replay(timeline(), "playing")
replay(timeline([0, 31]), "progress")
replay(timeline([0, 33]), "progress")
replay(timeline([0, 59.97]), "complete")
replay(timeline([0, 60]), "complete")
assert.deepEqual(summary(), [
  ["video_start", "replay", 0],
  ...[10, 25, 50, 75, 90].map((percent) => ["video_progress", "replay", percent]),
  ["video_complete", "replay", 100],
])
