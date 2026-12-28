import { useEffect, useState } from "react"
import { testerUsage, type PreviewOutcome } from "./analytics"

// Validation messages can quote input. Keep them out of analytics.
function previewOutcome(text: string, failed: boolean): PreviewOutcome {
  if (!failed) return "success"
  if (text.length > 200) return "too_long"
  if (/[^\x20-\x7e]/.test(text)) return "unsupported_character"
  return "word_too_wide"
}

export function useTesterActivity(surface: "comparison" | "tronbyt", text: string, failed: boolean) {
  const [report] = useState(() => testerUsage(surface))
  const [custom, setCustom] = useState(false)
  useEffect(() => {
    if (!custom || !text.trim()) return
    const outcome = previewOutcome(text, failed)
    const timer = setTimeout(() => report(outcome), 600)
    return () => clearTimeout(timer)
  }, [text, custom, failed, report])

  return (action?: "try_text" | "try_example") => {
    setCustom(action === "try_text")
    if (action) report(action)
  }
}
