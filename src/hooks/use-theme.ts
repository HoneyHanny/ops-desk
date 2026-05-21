import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark' | 'system'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('system')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('theme') as Theme | null
    if (stored) {
      setTheme(stored)
    } else {
      setTheme('system')
    }
  }, [])

  useEffect(() => {
    if (!mounted) return

    const html = document.documentElement
    let effectiveTheme = theme

    if (theme === 'system') {
      effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
    }

    if (effectiveTheme === 'dark') {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }

    if (theme !== 'system') {
      localStorage.setItem('theme', theme)
    } else {
      localStorage.removeItem('theme')
    }
  }, [theme, mounted])

  const toggleTheme = () => {
    setTheme((prev) => {
      const themes: Theme[] = ['light', 'dark', 'system']
      const current = themes.indexOf(prev)
      return themes[(current + 1) % themes.length]
    })
  }

  return {
    theme,
    setTheme,
    toggleTheme,
    mounted,
  }
}
