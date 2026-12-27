// Apply the saved theme before the first paint. Never store the specimen text.
;(function () {
  const key = "fido-six-theme"
  const media = matchMedia("(prefers-color-scheme: dark)")
  const root = document.documentElement
  function apply(value) {
    const choice = ["light", "dark", "system"].includes(value) ? value : "dark"
    root.dataset.choice = choice
    root.dataset.theme = choice === "system" ? (media.matches ? "dark" : "light") : choice
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === "dark" ? "#1c2428" : "#e2e7e9"
    window.dispatchEvent(new Event("fido-theme"))
  }
  window.selectTheme = (value) => {
    try {
      localStorage.setItem(key, value)
    } catch {}
    apply(value)
  }
  window.addEventListener("storage", (e) => {
    if (e.key === key) apply(e.newValue)
  })
  media.addEventListener("change", () => apply(root.dataset.choice))
  try {
    apply(localStorage.getItem(key))
  } catch {
    apply("dark")
  }
})()
