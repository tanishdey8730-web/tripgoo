import { useTheme } from '../state/ThemeContext.jsx'

export function ThemeToggle() {
  const { theme, resolvedTheme, toggle, setTheme } = useTheme()

  return (
    <div className="theme-toggle" role="group" aria-label="Theme switcher">
      <button
        type="button"
        className="btn btn-ghost theme-btn"
        onClick={toggle}
        aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        title="Toggle theme"
      >
        {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
      </button>
      <select
        className="input theme-select"
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        aria-label="Theme preference"
        title="Theme preference"
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  )
}

