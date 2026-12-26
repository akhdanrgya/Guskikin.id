import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Reads the setting from the browser. Only call this in effects and event handlers. */
export const prefersReducedMotionNow = () => window.matchMedia(QUERY).matches

/**
 * Like framer-motion's `useReducedMotion`, but false during hydration. The server cannot know the
 * visitor's setting, so reading it in the first render makes the HTML differ from the client.
 */
export const useHydratedReducedMotion = () =>
  useSyncExternalStore(subscribe, prefersReducedMotionNow, () => false)
