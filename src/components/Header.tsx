'use client'

import { useState, useEffect } from 'react'
import { Menu, X, User, LogOut, Sun, Moon } from 'lucide-react'
import Link from 'next/link'
import { useTheme } from '@/components/ThemeProvider'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const { theme, toggleTheme, isLoaded } = useTheme()

  useEffect(() => {
    // Verificar si el usuario está autenticado
    const userId = localStorage.getItem('userId')
    const role = localStorage.getItem('userRole')

    if (userId && role) {
      setIsAuthenticated(true)
      setUserRole(role)
    }
  }, [])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      localStorage.removeItem('userId')
      localStorage.removeItem('userRole')
      localStorage.removeItem('userName')
      localStorage.removeItem('theme')
      setIsAuthenticated(false)
      setUserRole(null)
      window.location.href = '/'
    } catch (error) {
      console.error('Error during logout:', error)
    }
  }

  return (
    <header className="bg-white dark:bg-slate-900 shadow-lg relative transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <h1 className="text-3xl font-bold text-blue-600">FreelancersBB</h1>
              <span className="ml-2 text-sm text-gray-600 dark:text-gray-400 hidden sm:block">Bahía Blanca</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Inicio
            </Link>
            <Link href="/profesionales" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Profesionales
            </Link>
            <Link href="/blog" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Blog
            </Link>
            {userRole !== 'PROFESSIONAL' && (
              <Link href="/servicios" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Solicitar Servicio
              </Link>
            )}

            {/* Opciones según estado de autenticación */}
            {isAuthenticated ? (
              <>
                {userRole === 'ADMIN' && (
                  <Link href="/admin" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center font-medium">
                    <User className="mr-1" size={16} />
                    Panel Admin
                  </Link>
                )}

                {userRole === 'PROFESSIONAL' && (
                  <>
                    <Link href="/oportunidades" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      Oportunidades
                    </Link>
                    <Link href="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center">
                      <User className="mr-1" size={16} />
                      Mi Dashboard
                    </Link>
                    <Link href="/dashboard/editar-perfil" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                      Editar Perfil
                    </Link>
                  </>
                )}

                {userRole === 'CLIENT' && (
                  <Link href="/mis-solicitudes" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    Mis Solicitudes
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors flex items-center"
                >
                  <LogOut className="mr-1" size={16} />
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Iniciar Sesión
                </Link>
                <div className="flex space-x-2">
                  <Link href="/registro-cliente" className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm">
                    Cliente
                  </Link>
                  <Link href="/registro-profesional" className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                    Profesional
                  </Link>
                </div>
              </>
            )}

            {/* Theme Toggle Button */}
            {isLoaded && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              >
                {theme === 'dark' ? (
                  <Sun size={20} className="text-yellow-500" />
                ) : (
                  <Moon size={20} className="text-slate-600" />
                )}
              </button>
            )}
          </nav>

          {/* Mobile: Theme toggle + menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Mobile Theme Toggle */}
            {isLoaded && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
                aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              >
                {theme === 'dark' ? (
                  <Sun size={18} className="text-yellow-500" />
                ) : (
                  <Moon size={18} className="text-slate-600" />
                )}
              </button>
            )}

            {/* Mobile menu button */}
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
              aria-expanded="false"
            >
              <span className="sr-only">Abrir menú principal</span>
              {isMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 shadow-lg">
            <Link
              href="/"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
              onClick={() => setIsMenuOpen(false)}
            >
              Inicio
            </Link>
            <Link
              href="/profesionales"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
              onClick={() => setIsMenuOpen(false)}
            >
              Profesionales
            </Link>
            <Link
              href="/blog"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
              onClick={() => setIsMenuOpen(false)}
            >
              Blog
            </Link>
            {userRole !== 'PROFESSIONAL' && (
              <Link
                href="/servicios"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                onClick={() => setIsMenuOpen(false)}
              >
                Solicitar Servicio
              </Link>
            )}

            {/* Opciones móviles según estado de autenticación */}
            {isAuthenticated ? (
              <>
                {userRole === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User className="mr-2" size={16} />
                    Panel Admin
                  </Link>
                )}

                {userRole === 'PROFESSIONAL' && (
                  <>
                    <Link
                      href="/oportunidades"
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Oportunidades
                    </Link>
                    <Link
                      href="/dashboard"
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User className="mr-2" size={16} />
                      Mi Dashboard
                    </Link>
                    <Link
                      href="/dashboard/editar-perfil"
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-purple-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Editar Perfil
                    </Link>
                  </>
                )}

                {userRole === 'CLIENT' && (
                  <Link
                    href="/mis-solicitudes"
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Mis Solicitudes
                  </Link>
                )}

                <button
                  onClick={() => {
                    setIsMenuOpen(false)
                    handleLogout()
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center"
                >
                  <LogOut className="mr-2" size={16} />
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/registro-cliente"
                  className="block px-3 py-2 rounded-md text-base font-medium bg-green-600 text-white hover:bg-green-700 mx-3 mt-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Registrarse como Cliente
                </Link>
                <Link
                  href="/registro-profesional"
                  className="block px-3 py-2 rounded-md text-base font-medium bg-blue-600 text-white hover:bg-blue-700 mx-3 mt-1"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Registrarse como Profesional
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
