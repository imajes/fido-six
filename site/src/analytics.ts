const measurementId = "G-SQB2YLF3EC"
const origin = "https://fido-six.imaj.es"

type AnalyticsWindow = Window & {
  dataLayer?: IArguments[]
  gtag?: (...args: unknown[]) => void
}

export function startAnalytics(browser: AnalyticsWindow) {
  if (browser.location.origin !== origin || browser.gtag) return

  const queue = (browser.dataLayer ??= [])
  browser.gtag = function () {
    queue.push(arguments)
  }
  browser.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  })
  browser.gtag("js", new Date())
  // GA4 handles the initial view, outbound clicks and ZIP downloads.
  browser.gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: "none",
  })

  const script = browser.document.createElement("script")
  script.async = true
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId
  browser.document.head.append(script)
}

function send(name: string, params: Record<string, string | number>) {
  if (typeof window === "undefined" || window.location.origin !== origin) return
  const browser: AnalyticsWindow = window
  browser.gtag?.("event", name, params)
}

// Use only the navigation entry, never a raw URL fragment or a visitor's text.
export function trackSection(page: readonly [string, string] | undefined) {
  send("page_view", {
    page_title: page ? page[1] + " · Fido Six" : "Fido Six",
    page_location: origin + "/" + (page?.[0] ?? ""),
  })
}

export function testerUsage(surface: "comparison" | "tronbyt", report = send) {
  const seen = new Set<string>()
  return (action: "try_text" | "try_example") => {
    if (seen.has(action)) return
    seen.add(action)
    report(action, { tester: surface })
  }
}

// Each playback owns its milestones. The player's played ranges exclude
// skipped footage and count repeated stretches only once.
export function filmUsage(method: "autoplay" | "play" | "replay", report = send) {
  const milestones = [10, 25, 50, 75, 90]
  let started = false
  let finished = false
  return (video: Pick<HTMLVideoElement, "duration" | "played">, action: "playing" | "progress" | "complete" | "skip") => {
    if (finished) return
    const { duration, played } = video
    const record = (name: string, percent: number) =>
      report(name, {
        video_title: "How I made Fido Six",
        video_provider: "html5",
        video_percent: percent,
        play_method: method,
      })
    if (action === "playing" && !started) {
      started = true
      record("video_start", 0)
    }
    let seconds = 0
    for (let i = 0; i < played.length; i++) seconds += played.end(i) - played.start(i)
    const percent = Number.isFinite(duration) && duration > 0 ? (100 * seconds) / duration : 0
    while (started && milestones.length && percent >= milestones[0]) record("video_progress", milestones.shift()!)
    if (action === "skip" || action === "complete") {
      finished = true
      if (action === "skip") record("video_skip", Math.floor(percent))
      else if (started && percent >= 95) record("video_complete", 100)
    }
  }
}
