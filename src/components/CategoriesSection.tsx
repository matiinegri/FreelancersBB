'use client'

import { useEffect, useState } from 'react'
import { HelpPanel } from './HelpPanel'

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
          setCategories(data)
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

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Servicios Disponibles</h3>
          <div className="flex justify-center">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <div key={i} className="text-center p-6 bg-gray-50 rounded-lg animate-pulse">
                  <div className="w-12 h-12 bg-gray-300 rounded mx-auto mb-3"></div>
                  <div className="w-16 h-4 bg-gray-300 rounded mx-auto"></div>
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
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Servicios Disponibles</h3>
          <div className="text-center">
            <p className="text-gray-600">No se pudieron cargar las categorías en este momento.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Servicios Disponibles</h3>
        <div className="flex justify-center">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6 w-full">
            {categories.map((category) => (
              <div
                key={category.id}
                className="text-center p-6 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer group"
                title={category.description || category.name}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon || '🔧'}
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">{category.name}</h4>
              </div>
            ))}
          </div>
        </div>
        <div className="text-center mt-8">
          <p className="text-gray-600">
            ¿No encuentras tu especialidad?

            <button
              onClick={() => setIsHelpPanelOpen(true)}
              className="text-blue-600 hover:underline ml-1 font-medium bg-transparent border-none cursor-pointer inline"
            >
              Contáctanos
            </button>
          </p>
        </div>
      </div>
      <HelpPanel isOpen={isHelpPanelOpen} onClose={() => setIsHelpPanelOpen(false)} />
    </section>
  )
}
