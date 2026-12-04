const REDUCED_MOTION_STORAGE_KEY = 'reduced-motion'
const REDUCED_MOTION_EVENT = 'reduced-motion-change'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export const getStoredReducedMotion = () => {
  return localStorage.getItem(REDUCED_MOTION_STORAGE_KEY) === 'true'
}

export const getSystemReducedMotion = () => {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

export const prefersReducedMotion = () => {
  return getStoredReducedMotion() || getSystemReducedMotion()
}

export const setReducedMotion = (isReduced: boolean) => {
  localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(isReduced))
  window.dispatchEvent(new Event(REDUCED_MOTION_EVENT))
}

export const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_MOTION_QUERY)
  window.addEventListener(REDUCED_MOTION_EVENT, onChange)
  media.addEventListener('change', onChange)
  return () => {
    window.removeEventListener(REDUCED_MOTION_EVENT, onChange)
    media.removeEventListener('change', onChange)
  }
}
