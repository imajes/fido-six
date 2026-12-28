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
  try {
    browser.gtag?.("event", name, params)
  } catch {
    // A blocked or replaced tag must not interrupt the reader or its controls.
  }
}

// Use only the navigation entry, never a raw URL fragment or a visitor's text.
export function trackSection(page: readonly [string, string] | undefined) {
  send("page_view", {
    page_title: page ? page[1] + " · Fido Six" : "Fido Six",
    page_location: origin + "/" + (page?.[0] ?? ""),
  })
}

export type CopySource = "pixlet_example" | "run_example" | "terminal" | "integration" | "suggestion"
export type PreviewOutcome = "success" | "unsupported_character" | "too_long" | "word_too_wide"
export type FilmFailure = "autoplay_blocked" | "timeout" | "playback_error"
type RenderOption = "graded_light" | "adaptive_descenders" | "night_estimate" | "letter_spacing"

// Only published sample names and fixed control IDs belong in event parameters.
export const track = {
  setup(method: "app" | "tronbyt" | "terminal" | "bdf") {
    send("setup_view", { setup_method: method })
  },
  copy(source: CopySource, copied: boolean) {
    const success = source === "suggestion" ? "suggestion_copy" : "code_copy"
    send(copied ? success : "copy_failed", { copy_source: source })
  },
  compare(sample: string, detail?: "gate" | "line_breaks" | "word_gaps") {
    if (detail) send("comparison_detail", { sample_name: sample, detail })
    else send("comparison_open", { sample_name: sample })
  },
  calibrate() {
    send("display_calibrate", {})
  },
  storyComplete(story: string) {
    send("story_complete", { sample_name: story })
  },
  glyph(char: string) {
    if (!/^[ -~]$/.test(char)) return
    const code = char.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")
    send("glyph_explore", { glyph: "U+" + code })
  },
  context() {
    send("contextual_forms_view", {})
  },
  option(control: RenderOption | "crossbar" | "turned_foot", enabled: boolean) {
    const experiment = control === "crossbar" || control === "turned_foot"
    send(experiment ? "glyph_experiment" : "render_option_change", { control, state: enabled ? "on" : "off" })
  },
  filmFailure(reason: FilmFailure) {
    send("video_unavailable", { reason })
  },
}

export function testerUsage(surface: "comparison" | "tronbyt", report = send) {
  const seen = new Set<string>()
  return (action: "try_text" | "try_example" | PreviewOutcome) => {
    if (seen.has(action)) return
    seen.add(action)
    if (action === "try_example" || action === "try_text") report(action, { tester: surface })
    else if (action === "success") report("preview_success", { tester: surface })
    else report("preview_error", { tester: surface, reason: action })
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
