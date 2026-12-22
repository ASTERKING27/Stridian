import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { useFocusEffect } from 'expo-router'

/* Load something from the API when the screen opens and again whenever one of `deps`
   changes. A failed reload keeps the last good data on screen (the error says why);
   `refresh` is the pull-to-refresh version of `reload`. */
export function useData(fetch, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(() => fetch().then(d => { setData(d); setError(null); return d }, setError), deps)
  useEffect(() => { reload() }, [reload])
  const refresh = useCallback(async () => { setRefreshing(true); await reload(); setRefreshing(false) }, [reload])
  return { data, setData, error, reload, refreshing, refresh }
}

/* Run `fn` again when the screen comes back into view: a page pushed over it closed, its
   tab was switched back to, or the app was reopened (from a notification, overnight) — not
   when it first opens, where it has just loaded. */
export function useBackInView(fn, active = true) {
  const first = useRef(true)
  const latest = useRef(fn)
  latest.current = fn
  useFocusEffect(useCallback(() => {
    if (first.current) first.current = false
    else if (active) latest.current()
    if (!active) return undefined
    const sub = AppState.addEventListener('change', a => { if (a === 'active') latest.current() })
    return () => sub.remove()
  }, [active]))
}

/* Run `fn` every `ms` while `on`, and only with the screen in view: a page pushed over it
   stops the asking until it closes. */
export function usePoll(fn, ms, on) {
  useFocusEffect(useCallback(() => {
    if (!on) return undefined
    const t = setInterval(fn, ms)
    return () => clearInterval(t)
  }, [fn, ms, on]))
}
