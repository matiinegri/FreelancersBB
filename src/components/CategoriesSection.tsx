'use client'

import { useEffect, useState } from 'react'
import { HelpPanel } from './HelpPanel'
import Link from 'next/link'
import { X, ChevronRight } from 'lucide-react'

interface Category {
  id: string
  name: string
  description: string | null
  icon: string | null
  active: boolean
  createdAt: string
}

export function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [isHelpPanelOpen, setIsHelpPanelOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetch('/api/categories')
      .then(res => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }
        return res.json()
      })
      .then(data => {
        // Asegurar que data es un array
        if (Array.isArray(data)) {
          // Ordenar categorías según prioridad solicitada
          const priorityOrder = [
            'Albañilería',
            'Carpintería',
            'Electricidad',
            'Gas',
            'Plomería',
            'Instalación de AA',
            'Herrería',
            'Mudanzas',
            'Jardinería'
          ]

          const sortedCategories = [...data].sort((a, b) => {
            const indexA = priorityOrder.findIndex(p => p.toLowerCase() === a.name.toLowerCase())
            const indexB = priorityOrder.findIndex(p => p.toLowerCase() === b.name.toLowerCase())

            // Si ambos están en la lista de prioridad, ordenar por su posición en ella
            if (indexA !== -1 && indexB !== -1) return indexA - indexB
            // Si solo A está en la lista, va primero
            if (indexA !== -1) return -1
            // Si solo B está en la lista, va primero
            if (indexB !== -1) return 1
            // Si ninguno está, ordenar alfabéticamente
            return a.name.localeCompare(b.name)
          })

          setCategories(sortedCategories)
        } else {
          console.error('Expected array but got:', data)
          setCategories([])
          setError(true)
        }
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching categories:', error)
        setCategories([])
        setError(true)
        setLoading(false)
      })
  }, [])

  // Mostrar solo las primeras 9 categorías en la grilla principal
  const displayedCategories = categories.slice(0, 9)
  const hasMoreCategories = categories.length > 9

  if (loading) {
    return (
      <section className="py-16 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">Servicios Disponibles</h3>
          <div className="flex justify-center">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <div key={i} className="text-center p-6 bg-gray-50 dark:bg-slate-800 rounded-lg animate-pulse">
                  <div className="w-12 h-12 bg-gray-300 dark:bg-slate-700 rounded mx-auto mb-3"></div>
                  <div className="w-16 h-4 bg-gray-300 dark:bg-slate-700 rounded mx-auto"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error || categories.length === 0) {
    return (
      <section className="py-16 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">Servicios Disponibles</h3>
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400">No se pudieron cargar las categorías en este momento.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4">
        <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">Servicios Disponibles</h3>
        <div className="flex justify-center">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6 w-full">
            {displayedCategories.map((category) => (
              <Link
                key={category.id}
                href={`/profesionales?category=${encodeURIComponent(category.name)}`}
                className="text-center p-6 bg-gray-50 dark:bg-slate-800 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-700 hover:shadow-md transition-all cursor-pointer group"
                title={category.description || category.name}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon || '🔧'}
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{category.name}</h4>
              </Link>
            ))}

            {/* Botón "Ver Más" */}
            {hasMoreCategories && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-800/40 dark:hover:to-blue-700/40 hover:shadow-md transition-all cursor-pointer group border-2 border-dashed border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  ➕
                </div>
                <h4 className="font-semibold text-blue-600 dark:text-blue-400 text-sm flex items-center justify-center">
                  Ver Más
                  <ChevronRight size={16} className="ml-1" />
                </h4>
              </button>
            )}
          </div>
        </div>
        <div className="text-center mt-8">
          <p className="text-gray-600 dark:text-gray-400">
            ¿No encuentras tu especialidad?

            <button
              onClick={() => setIsHelpPanelOpen(true)}
              className="text-blue-600 dark:text-blue-400 hover:underline ml-1 font-medium bg-transparent border-none cursor-pointer inline"
            >
              Contáctanos
            </button>
          </p>
        </div>
      </div>
      <HelpPanel isOpen={isHelpPanelOpen} onClose={() => setIsHelpPanelOpen(false)} />

      {/* Modal de todos los servicios */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Todos los Servicios</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X size={24} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/profesionales?category=${encodeURIComponent(category.name)}`}
                    onClick={() => setIsModalOpen(false)}
                    className="text-center p-4 bg-gray-50 dark:bg-slate-800 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-700 hover:shadow-md transition-all cursor-pointer group"
                    title={category.description || category.name}
                  >
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                      {category.icon || '🔧'}
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{category.name}</h4>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
