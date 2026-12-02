const mq = (q) => typeof window !== 'undefined' && window.matchMedia && window.matchMedia(q).matches

export const reduced = mq('(prefers-reduced-motion: reduce)')
export const coarse = mq('(pointer: coarse)')
export const lowEnd = typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2)
export const isMobile = () => window.innerWidth < 760 || coarse

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
