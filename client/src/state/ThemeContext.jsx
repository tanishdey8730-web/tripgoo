import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext(null)

const KEY = 'tripgo_theme' // 'light' | 'dark' | 'system'

function getSystemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme) {
  const resolved = theme === 'system' ? getSystemTheme() : theme
  document.documentElement.dataset.theme = resolved
  document.documentElement.style.colorScheme = resolved
  return resolved
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('system')
  const [resolvedTheme, setResolvedTheme] = useState('dark')

  useEffect(() => {
    const stored = localStorage.getItem(KEY)
    const next = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
    setTheme(next)
  }, [])

  useEffect(() => {
    const resolved = applyTheme(theme)
    setResolvedTheme(resolved)
    localStorage.setItem(KEY, theme)

    // Track system changes only in system mode
    if (theme !== 'system' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setResolvedTheme(applyTheme('system'))
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [theme])

  const value = useMemo(() => {
    function toggle() {
      // One-click: flips between light/dark (does not stick to system)
      setTheme((t) => {
        const currentResolved = t === 'system' ? getSystemTheme() : t
        return currentResolved === 'dark' ? 'light' : 'dark'
      })
    }

    return {
      theme,
      resolvedTheme,
      setTheme,
      toggle,
    }
  }, [resolvedTheme, theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}

