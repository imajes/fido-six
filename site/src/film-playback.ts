export function leavesFilm(hash: string) {
  return ["#read", "#try", "#pixlet", "#specimen", "#about"].includes(hash.split("/")[0])
}

type Timeline = Pick<HTMLVideoElement, "currentTime" | "duration" | "ended" | "seeking">

// Native players can pause on the last decoded frame before delivering
// "ended". This film is 30 fps. Allow one frame and media-clock rounding.
export function filmFinished({ currentTime, duration, ended, seeking }: Timeline) {
  return !seeking && (ended || (Number.isFinite(duration) && duration > 0 && currentTime >= duration - 0.05))
}

type StartFailure = "blocked" | "timeout" | "playback_error"

export function startFilm(video: HTMLVideoElement, unavailable: (reason: StartFailure) => void) {
  let pending = true
  const stopWaiting = () => {
    pending = false
    clearTimeout(timeout)
  }
  const failed = (reason: StartFailure) => {
    if (pending) {
      stopWaiting()
      unavailable(reason)
    }
  }
  // Bound only the initial attempt. A visitor can pause the film as long as
  // they want, and buffering after playback starts never ends a viewing.
  const timeout = setTimeout(() => failed("timeout"), 8000)
  video.addEventListener("playing", stopWaiting)
  video.muted = true
  void video.play().then(stopWaiting, (error) => failed(error?.name === "NotAllowedError" ? "blocked" : "playback_error"))
  return () => {
    stopWaiting()
    video.removeEventListener("playing", stopWaiting)
  }
}
