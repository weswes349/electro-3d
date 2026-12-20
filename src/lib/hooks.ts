import { useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { useExplorerStore } from '@/store/explorerStore'

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return matches
}

/** Publie la position écran d'un élément HTML : le disjoncteur 3D vient s'y « garer ». */
export function useAnchorRect(ref: RefObject<HTMLElement | null>, active: boolean) {
  useLayoutEffect(() => {
    if (!active) return
    const el = ref.current
    if (!el) return
    const update = () => {
      const r = el.getBoundingClientRect()
      useExplorerStore.getState().set({ anchor: { x: r.x, y: r.y, width: r.width, height: r.height } })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [ref, active])
}

/** Attend le chargement des polices (les textures canvas les utilisent). */
export function useFontsReady(timeoutMs = 1500) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        setReady(true)
      }
    }
    const t = window.setTimeout(finish, timeoutMs)
    Promise.all([
      document.fonts.load('500 20px "Inter Variable"'),
      document.fonts.load('800 20px "Inter Variable"'),
      document.fonts.load('italic 800 20px "Inter Variable"'),
    ])
      .then(() => document.fonts.ready)
      .then(finish)
      .catch(finish)
    return () => window.clearTimeout(t)
  }, [timeoutMs])
  return ready
}
