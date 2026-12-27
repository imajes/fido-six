export function leavesFilm(hash: string) {
  return ["#read", "#try", "#pixlet", "#specimen", "#about"].includes(hash.split("/")[0])
}

type Timeline = Pick<HTMLVideoElement, "currentTime" | "duration" | "ended" | "seeking">

// Native players can pause on the last decoded frame before delivering
// "ended". This film is 30 fps. Allow one frame and media-clock rounding.
export function filmFinished({ currentTime, duration, ended, seeking }: Timeline) {
  return !seeking && (ended || (Number.isFinite(duration) && duration > 0 && currentTime >= duration - 0.05))
}

export function startFilm(video: HTMLVideoElement, unavailable: () => void) {
  let pending = true
  const stopWaiting = () => {
    pending = false
    clearTimeout(timeout)
  }
  const blocked = () => {
    if (pending) {
      stopWaiting()
      unavailable()
    }
  }
  // Bound only the initial attempt. A visitor can pause the film as long as
  // they want, and buffering after playback starts never ends a viewing.
  const timeout = setTimeout(blocked, 8000)
  video.addEventListener("playing", stopWaiting)
  video.muted = true
  void video.play().then(stopWaiting, blocked)
  return () => {
    stopWaiting()
    video.removeEventListener("playing", stopWaiting)
  }
}
