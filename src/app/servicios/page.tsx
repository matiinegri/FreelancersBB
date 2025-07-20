'use client'

import { useState } from 'react'
import { MapPin, DollarSign, Clock, MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function ServiceRequestPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    budget: '',
    urgency: 'NORMAL',
    preferredContact: 'WHATSAPP',
    phone: ''
  })

  const categories = [
    { id: 'albanileria', name: 'Albañilería', icon: '🏗️' },
    { id: 'plomeria', name: 'Plomería', icon: '🔧' },
    { id: 'electricidad', name: 'Electricidad', icon: '⚡' },
    { id: 'gas', name: 'Gas', icon: '🔥' },
    { id: 'pintura', name: 'Pintura', icon: '🎨' },
    { id: 'carpinteria', name: 'Carpintería', icon: '🪚' },
    { id: 'jardineria', name: 'Jardinería', icon: '🌱' },
    { id: 'limpieza', name: 'Limpieza', icon: '🧽' }
  ]

  const urgencyLevels = [
    { value: 'LOW', label: 'Baja - Cuando tengas tiempo', color: 'text-green-600' },
    { value: 'NORMAL', label: 'Normal - Esta semana', color: 'text-blue-600' },
    { value: 'HIGH', label: 'Alta - En los próximos días', color: 'text-orange-600' },
    { value: 'URGENT', label: 'Urgente - Hoy mismo', color: 'text-red-600' }
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Aquí se enviaría la solicitud a la API
    console.log('Solicitud de servicio:', formData)
    alert('¡Solicitud enviada! Los profesionales interesados se pondrán en contacto contigo.')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="text-2xl font-bold text-blue-600">FreelancersBB</Link>
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600">Inicio</Link>
              <Link href="/profesionales" className="text-gray-700 hover:text-blue-600">Profesionales</Link>
              <Link href="/servicios" className="text-blue-600 font-semibold">Solicitar Servicio</Link>
              <Link href="/registro" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Registrarse
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Solicita un Servicio</h1>
            <p className="text-gray-600">Describe lo que necesitas y recibe propuestas de profesionales calificados</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Título del trabajo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título del trabajo *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="Ej: Reparación de cañería en cocina"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.title}
                onChange={handleInputChange}
              />
            </div>

            {/* Categoría */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoría del servicio *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      formData.category === category.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category.id}
                      className="sr-only"
                      onChange={handleInputChange}
                    />
                    <span className="text-2xl mb-2">{category.icon}</span>
                    <span className="text-sm font-medium text-center">{category.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción detallada *
              </label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="Describe en detalle qué necesitas, materiales, tiempo estimado, etc."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.description}
                onChange={handleInputChange}
              />
            </div>

            {/* Ubicación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline mr-1" size={16} />
                Ubicación *
              </label>
              <input
                type="text"
                name="location"
                required
                placeholder="Dirección o barrio en Bahía Blanca"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.location}
                onChange={handleInputChange}
              />
            </div>

            {/* Presupuesto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="inline mr-1" size={16} />
                Presupuesto estimado (opcional)
              </label>
              <input
                type="number"
                name="budget"
                placeholder="Monto en pesos argentinos"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={formData.budget}
                onChange={handleInputChange}
              />
              <p className="text-sm text-gray-500 mt-1">
                Esto ayuda a los profesionales a hacer propuestas más precisas
              </p>
            </div>

            {/* Urgencia */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline mr-1" size={16} />
                Urgencia *
              </label>
              <div className="space-y-2">
                {urgencyLevels.map((level) => (
                  <label
                    key={level.value}
                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.urgency === level.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="urgency"
                      value={level.value}
                      className="mr-3"
                      onChange={handleInputChange}
                    />
                    <span className={`font-medium ${level.color}`}>{level.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Contacto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MessageCircle className="inline mr-1" size={16} />
                Información de contacto *
              </label>
              <div className="space-y-3">
                <div>
                  <select
                    name="preferredContact"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.preferredContact}
                    onChange={handleInputChange}
                  >
                    <option value="WHATSAPP">WhatsApp (recomendado)</option>
                    <option value="PHONE">Llamada telefónica</option>
                    <option value="EMAIL">Email</option>
                  </select>
                </div>
                <div>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="Número de teléfono"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Publicar Solicitud de Servicio
              </button>
              <p className="text-sm text-gray-500 text-center mt-3">
                Al publicar, aceptas nuestros términos de servicio. Los profesionales interesados se pondrán en contacto contigo.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
