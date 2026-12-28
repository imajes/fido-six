const measurementId = "G-SQB2YLF3EC"

type AnalyticsWindow = Window & {
  dataLayer?: IArguments[]
  gtag?: (...args: unknown[]) => void
}

export function startAnalytics(browser: AnalyticsWindow) {
  if (browser.location.origin !== "https://fido-six.imaj.es" || browser.gtag) return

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
  // Let GA4 handle page views. The reader never sends the contents of its text fields.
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
