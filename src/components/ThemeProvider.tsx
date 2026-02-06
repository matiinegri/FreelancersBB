'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextType {
    theme: Theme
    toggleTheme: () => void
    setTheme: (theme: Theme) => void
    isLoaded: boolean
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    toggleTheme: () => { },
    setTheme: () => { },
    isLoaded: false
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('light')
    const [isLoaded, setIsLoaded] = useState(false)

    // Cargar tema al montar
    useEffect(() => {
        const loadTheme = async () => {
            // Primero intentar cargar del servidor si hay usuario logueado
            const userId = localStorage.getItem('userId')

            if (userId) {
                try {
                    const res = await fetch('/api/user/preferences')
                    if (res.ok) {
                        const data = await res.json()
                        if (data.theme) {
                            applyTheme(data.theme)
                            setIsLoaded(true)
                            return
                        }
                    }
                } catch {
                    // Silenciar error, usar localStorage como fallback
                }
            }

            // Fallback a localStorage
            const savedTheme = localStorage.getItem('theme') as Theme | null
            if (savedTheme) {
                applyTheme(savedTheme)
            } else {
                // Por defecto: modo claro
                applyTheme('light')
            }
            setIsLoaded(true)
        }

        loadTheme()
    }, [])

    const applyTheme = (newTheme: Theme) => {
        setThemeState(newTheme)
        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }

    const setTheme = useCallback(async (newTheme: Theme) => {
        applyTheme(newTheme)
        localStorage.setItem('theme', newTheme)

        // Guardar en servidor si hay usuario logueado
        const userId = localStorage.getItem('userId')
        if (userId) {
            try {
                await fetch('/api/user/preferences', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ theme: newTheme })
                })
            } catch {
                // Silenciar error
            }
        }
    }, [])

    const toggleTheme = useCallback(() => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
    }, [theme, setTheme])

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isLoaded }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    return useContext(ThemeContext)
}
