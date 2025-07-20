'use client'

import { useState, useEffect } from 'react'
import { Search, MapPin, Star, Phone, MessageCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface Professional {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  description: string
  experience: number
  location: string
  hourlyRate: number
  isPremium: boolean
  verified: boolean
  rating: number
  reviewCount: number
  categories: string
}

export default function ProfessionalsPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('')

  const categories = ["Albañilería", "Plomería", "Electricidad", "Gas", "Pintura", "Carpintería", "Jardinería", "Limpieza"]
  const locations = ["centro", "villa-mitre", "palihue", "spurr", "universitario", "barrio-norte", "toda-la-ciudad"]

  // Cargar profesionales desde la API
  useEffect(() => {
    const loadProfessionals = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (selectedLocation) params.append('location', selectedLocation)
        if (searchTerm) params.append('search', searchTerm)
        
        const response = await fetch(`/api/professionals?${params}`)
        if (response.ok) {
          const data = await response.json()
          setProfessionals(data)
        } else {
          console.error('Error loading professionals')
        }
      } catch (error) {
        console.error('Error loading professionals:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProfessionals()
  }, [selectedLocation, searchTerm])

  const filteredProfessionals = professionals.filter(prof => {
    const matchesSearch = prof.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prof.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || prof.categories === selectedCategory
    const matchesLocation = !selectedLocation || prof.location === selectedLocation
    
    return matchesSearch && matchesCategory && matchesLocation
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="text-2xl font-bold text-blue-600">FreelancersBB</Link>
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600">Inicio</Link>
              <Link href="/profesionales" className="text-blue-600 font-semibold">Profesionales</Link>
              <Link href="/servicios" className="text-gray-700 hover:text-blue-600">Solicitar Servicio</Link>
              <Link href="/registro" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Registrarse
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Encuentra el profesional que necesitas</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar profesionales..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="">Todas las zonas</option>
              <option value="centro">Centro</option>
              <option value="villa-mitre">Villa Mitre</option>
              <option value="palihue">Palihue</option>
              <option value="spurr">Spurr</option>
              <option value="universitario">Universitario</option>
              <option value="barrio-norte">Barrio Norte</option>
              <option value="toda-la-ciudad">Toda la ciudad</option>
            </select>
            
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Buscar
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="animate-spin text-blue-600" size={48} />
            <span className="ml-3 text-gray-600">Cargando profesionales...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProfessionals.map(professional => (
              <div key={professional.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6">
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl mr-4">
                    {professional.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center">
                      <Link href={`/profesional/${professional.id}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                        {professional.name}
                      </Link>
                      {professional.verified && (
                        <span className="ml-2 text-green-500">✓</span>
                      )}
                    </div>
                    <p className="text-blue-600 font-medium">{professional.categories}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin size={14} className="mr-1" />
                      {professional.location}
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-3">{professional.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Star className="text-yellow-500 mr-1" size={16} />
                    <span className="font-semibold">{professional.rating.toFixed(1)}</span>
                    <span className="text-gray-500 ml-1">({professional.reviewCount} reseñas)</span>
                  </div>
                  <div className="text-right">
                    {professional.hourlyRate && (
                      <p className="text-lg font-bold text-gray-900">${professional.hourlyRate}/hora</p>
                    )}
                    <p className="text-sm text-gray-500">{professional.experience} años exp.</p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Link 
                    href={`/profesional/${professional.id}`}
                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center text-sm font-medium"
                  >
                    Ver perfil
                  </Link>
                  <a 
                    href={`https://wa.me/54${professional.phone}?text=Hola, vi tu perfil en FreelancersBB y me interesa contactarte`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <MessageCircle size={16} className="mr-2" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredProfessionals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No se encontraron profesionales con esos criterios.</p>
            <p className="text-gray-400">Intenta ajustar los filtros de búsqueda.</p>
          </div>
        )}
      </div>
    </div>
  )
}
