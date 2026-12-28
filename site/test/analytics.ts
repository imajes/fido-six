import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { startAnalytics } from "../src/analytics"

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
