import React, { createContext, useContext, useEffect, useState } from 'react'

export type ThemeMode = 'dark' | 'light' | 'system'
export type AccentColor = 'cyan' | 'violet' | 'emerald' | 'amber'

interface ThemeContextType {
  theme: ThemeMode
  accent: AccentColor
  setTheme: (t: ThemeMode) => void
  setAccent: (a: AccentColor) => void
  effectiveTheme: 'dark' | 'light'
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('wf_theme') as ThemeMode) || 'dark'
  })

  const [accent, setAccentState] = useState<AccentColor>(() => {
    return (localStorage.getItem('wf_accent') as AccentColor) || 'cyan'
  })

  const [effectiveTheme, setEffectiveTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    localStorage.setItem('wf_theme', theme)
    let isDark = theme === 'dark'
    if (theme === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    setEffectiveTheme(isDark ? 'dark' : 'light')

    const root = document.documentElement
    root.classList.remove('theme-dark', 'theme-light')
    root.classList.add(isDark ? 'theme-dark' : 'theme-light')
  }, [theme])

  useEffect(() => {
    localStorage.setItem('wf_accent', accent)
    const root = document.documentElement
    root.classList.remove('accent-cyan', 'accent-violet', 'accent-emerald', 'accent-amber')
    root.classList.add(`accent-${accent}`)
  }, [accent])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        accent,
        setTheme: setThemeState,
        setAccent: setAccentState,
        effectiveTheme
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
