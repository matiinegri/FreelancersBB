'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, MapPin, Star, MessageCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { VerificationBadge } from '@/components/VerificationBadge'
import { PremiumBadge } from '@/components/PremiumBadge'
import { ZONES } from '@/lib/constants'

interface Professional {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  description: string
  experience: number
  location: string

  isPremium: boolean
  verified: boolean
  rating: number
  reviewCount: number
  categories: string
  availabilityStatus?: 'available' | 'busy' | 'unavailable'
  profileImage?: string | null
}

function ProfessionalsContent() {
  const searchParams = useSearchParams()
  const categoryFromUrl = searchParams.get('category')

  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || '')
  const [selectedLocation, setSelectedLocation] = useState('')

  const categories = [
    "Albañilería",
    "Plomería",
    "Electricidad",
    "Gas",
    "Pintura",
    "Carpintería",
    "Jardinería",
    "Limpieza",
    "Instalación de AA",
    "Cuidador de Mascotas",
    "Arreglo de Heladeras",
    "Cerrajería",
    "Diseño y Remodelaciones",
    "Fotografía",
    "Herrería",
    "Mudanzas"
  ]

  // Actualizar categoría seleccionada cuando cambia la URL
  useEffect(() => {
    setSelectedCategory(categoryFromUrl || '')
  }, [categoryFromUrl])

  // Cargar profesionales desde la API
  useEffect(() => {
    const controller = new AbortController()
    const loadProfessionals = async () => {
      try {
        setLoading(true)
        setFailed(false)
        const params = new URLSearchParams()
        if (selectedLocation) params.append('location', selectedLocation)
        if (searchTerm) params.append('search', searchTerm)
        if (selectedCategory) params.append('category', selectedCategory)

        const response = await fetch(`/api/professionals?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error('No se pudo cargar el directorio')
        const data = await response.json()
        if (!Array.isArray(data)) throw new Error('Respuesta inesperada')
        if (!controller.signal.aborted) setProfessionals(data)
      } catch (error) {
        if (!controller.signal.aborted) setFailed(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadProfessionals()
    return () => controller.abort()
  }, [selectedLocation, searchTerm, selectedCategory, retry])

  const filteredProfessionals = professionals.filter(prof => {
    const matchesSearch = prof.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || prof.categories.includes(selectedCategory)
    const matchesLocation = !selectedLocation || prof.location === selectedLocation

    return matchesSearch && matchesCategory && matchesLocation
  })

  return (
    <div className="min-h-screen fbb-market">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="fbb-panel fbb-fields p-4 sm:p-6 mb-6">
          <p className="fbb-kicker">DIRECTORIO · BAHÍA BLANCA</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 mt-2">
            {selectedCategory
              ? `Profesionales de ${selectedCategory}`
              : 'Encontrá a quien necesitás'}
          </h1>

          <p className="text-secondary mb-4">Buscá por nombre, oficio o zona y contactá directamente desde el perfil.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="search"
                aria-label="Buscar profesionales por nombre o descripción"
                placeholder="Nombre o descripción"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              aria-label="Filtrar por oficio"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              aria-label="Filtrar por zona"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="">Todas las zonas</option>
              {ZONES.map((zone) => (
                <option key={zone} value={zone}>{zone}</option>
              ))}
            </select>


          </div>
        </div>

        <p className="text-sm text-secondary mb-3" role="status">{loading ? 'Buscando profesionales…' : failed ? 'Directorio no disponible' : `${filteredProfessionals.length} ${filteredProfessionals.length === 1 ? 'resultado' : 'resultados'}`}</p>
        {/* Results */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="animate-spin text-blue-600" size={48} />
            <span className="ml-3 text-gray-600 dark:text-gray-400">Cargando profesionales...</span>
          </div>
        ) : failed ? (
          <div className="fbb-panel p-6"><p>No se pudo cargar el directorio.</p><button className="fbb-quiet" onClick={() => setRetry(n => n + 1)}>Volver a intentar</button></div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProfessionals.map(professional => (
              <div key={professional.id} className={`fbb-panel hover:shadow-md transition-shadow p-4 sm:p-5 ${professional.isPremium ? 'border-2 border-yellow-400' : ''}`}>
                <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2 mb-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-xl row-span-2 overflow-hidden ${professional.isPremium
                    ? 'bg-yellow-50 text-yellow-600 border-2 border-yellow-400'
                    : 'bg-blue-100 text-blue-600'
                    }`}>
                    {professional.profileImage ? (
                      <img
                        src={professional.profileImage}
                        alt={professional.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      professional.name.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Availability Badge */}
                  <div className={`col-start-2 row-start-2 justify-self-start px-2 py-1 rounded-full text-xs font-medium border ${professional.availabilityStatus === 'available' ? 'bg-green-100 text-green-700 border-green-200' :
                    professional.availabilityStatus === 'busy' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                      'bg-red-100 text-red-700 border-red-200'
                    }`}>
                    {professional.availabilityStatus === 'available' ? 'Disponible' :
                      professional.availabilityStatus === 'busy' ? 'Ocupado' : 'No disponible'}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center">
                      <Link href={`/profesional/${professional.id}`} className="text-lg font-semibold break-words text-gray-900 dark:text-white hover:text-blue-600 transition-colors">
                        {professional.name}
                      </Link>
                      {professional.isPremium ? (
                        <div className="ml-2">
                          <PremiumBadge size={18} />
                        </div>
                      ) : professional.verified && (
                        <div className="ml-2">
                          <VerificationBadge size={18} />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {professional.categories.split(', ').map((cat, index) => (
                        <span key={index} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium border border-blue-100">
                          {cat}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <MapPin size={14} className="mr-1" />
                      {professional.location}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">{professional.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Star className="text-yellow-500 mr-1" size={16} />
                    <span className="font-semibold">{professional.rating.toFixed(1)}</span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">({professional.reviewCount} reseñas)</span>
                  </div>
                  <div className="text-right">

                    <p className="text-sm text-gray-500 dark:text-gray-400">{professional.experience} años exp.</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/profesional/${professional.id}`}
                    className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center text-sm font-medium"
                  >
                    Ver perfil
                  </Link>
                  {professional.availabilityStatus !== 'unavailable' ? (
                    <a
                      href={`https://wa.me/54${professional.phone}?text=Hola, vi tu perfil en FreelancersBB y me interesa contactarte`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                    >
                      <MessageCircle size={16} className="mr-2" />
                      WhatsApp
                    </a>
                  ) : (
                    <button
                      disabled
                      className="flex-1 bg-gray-300 text-gray-500 px-4 py-2 rounded-lg cursor-not-allowed flex items-center justify-center"
                    >
                      <MessageCircle size={16} className="mr-2" />
                      No disponible
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredProfessionals.length === 0 && !loading && !failed && (
          <div className="fbb-panel text-center p-5 sm:p-10">
            <p className="text-gray-500 dark:text-gray-400 text-lg">No se encontraron profesionales con esos criterios.</p>
            <p className="text-gray-400 dark:text-gray-500">Probá con otros filtros o publicá lo que necesitás.</p>
            <div className="fbb-actions justify-center"><button className="fbb-btn fbb-secondary" onClick={() => { setSearchTerm(''); setSelectedCategory(''); setSelectedLocation('') }}>Limpiar filtros</button><Link className="fbb-btn fbb-primary" href="/servicios">Publicar una solicitud</Link></div>
          </div>
        )}
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="min-h-screen fbb-market">
      <Header />
      <div className="flex justify-center items-center py-24">
        <Loader2 className="animate-spin text-blue-600" size={48} />
        <span className="ml-3 text-gray-600 dark:text-gray-400">Cargando...</span>
      </div>
    </div>
  )
}

export default function ProfessionalsPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ProfessionalsContent />
    </Suspense>
  )
}
