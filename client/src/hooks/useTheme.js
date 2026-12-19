import { useCallback, useEffect, useState } from 'react'

const KEY = 'crewup-theme'
function readPreference() {
  try { return localStorage.getItem(KEY) || 'system' } catch { return 'system' }
}

export default function useTheme() {
  const [preference, setPreference] = useState(readPreference)
  const apply = useCallback((next) => {
    const isDark = next === 'dark' || (next === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])
  useEffect(() => {
    apply(preference)
    try { localStorage.setItem(KEY, preference) } catch { /* Storage may be unavailable. */ }
    if (preference !== 'system') return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => apply('system')
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [apply, preference])
  return { preference, setPreference }
}
