import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { filmUsage, startAnalytics, testerUsage } from "../src/analytics"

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
  assert.deepEqual(events.splice(0), [
    ["try_text", { tester: surface }],
    ["try_example", { tester: surface }],
  ])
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
