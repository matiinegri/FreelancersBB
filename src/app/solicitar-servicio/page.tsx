'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, MapPin, DollarSign, Clock, FileText, User } from 'lucide-react'
import { Header } from '@/components/Header'
import { useNotification } from '@/components/NotificationProvider'

interface Category {
  id: string
  name: string
}

export default function RequestServicePage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    budget: '',
    urgency: 'normal',
    preferredContact: 'whatsapp'
  })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const { showSuccess, showError } = useNotification()
  const [userName, setUserName] = useState('')

  useEffect(() => {
    // Verificar autenticación
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    const storedUserName = localStorage.getItem('userName')
    
    if (!userId || userRole !== 'CLIENT') {
      // Redirigir a login si no es cliente autenticado
      showError('Debes iniciar sesión como cliente para solicitar servicios')
      window.location.href = '/login'
      return
    }

    setIsAuthenticated(true)
    setUserName(storedUserName || 'Usuario')
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      }
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.description.trim()) {
      showError('El título y la descripción son obligatorios')
      return
    }

    try {
      setLoading(true)
      
      const userId = localStorage.getItem('userId')
      
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userId: userId,
          budget: formData.budget ? parseFloat(formData.budget) : null
        })
      })

      if (response.ok) {
        showSuccess('¡Servicio solicitado exitosamente! Los profesionales podrán contactarte pronto.')
        window.location.href = '/dashboard'
      } else {
        const data = await response.json()
        showError(data.error || 'Error al enviar la solicitud')
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver
          </button>
          
          <div className="flex items-center mb-4">
            <User className="mr-3 text-blue-600" size={24} />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Solicitar Servicio</h1>
              <p className="text-gray-600">Bienvenido, {userName}</p>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Título */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Título del servicio *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ej: Diseño de logo para mi empresa"
                required
              />
            </div>

            {/* Descripción */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Descripción detallada *
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe en detalle qué necesitas, incluye especificaciones, plazos, etc."
                required
              />
            </div>

            {/* Categoría */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Categoría
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecciona una categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Ubicación */}
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline mr-1" size={16} />
                  Ubicación
                </label>
                <input
                  type="text"
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Bahía Blanca, Buenos Aires"
                />
              </div>

              {/* Presupuesto */}
              <div>
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="inline mr-1" size={16} />
                  Presupuesto (ARS)
                </label>
                <input
                  type="number"
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => setFormData({...formData, budget: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Deja vacío si es 'a convenir'"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Urgencia */}
              <div>
                <label htmlFor="urgency" className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="inline mr-1" size={16} />
                  Urgencia
                </label>
                <select
                  id="urgency"
                  value={formData.urgency}
                  onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="low">Baja - No hay prisa</option>
                  <option value="normal">Normal - En esta semana</option>
                  <option value="high">Alta - En 2-3 días</option>
                  <option value="urgent">Urgente - Hoy o mañana</option>
                </select>
              </div>

              {/* Medio de contacto preferido */}
              <div>
                <label htmlFor="preferredContact" className="block text-sm font-medium text-gray-700 mb-2">
                  Contacto preferido
                </label>
                <select
                  id="preferredContact"
                  value={formData.preferredContact}
                  onChange={(e) => setFormData({...formData, preferredContact: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="phone">Llamada telefónica</option>
                  <option value="email">Email</option>
                </select>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Tu información de contacto</h3>
              <p className="text-sm text-blue-800">
                Los profesionales te contactarán usando la información de tu perfil. 
                Asegúrate de que tus datos estén actualizados en la configuración de tu cuenta.
              </p>
            </div>

            {/* Botón submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <FileText className="mr-2" size={20} />
              {loading ? 'Enviando solicitud...' : 'Publicar Solicitud de Servicio'}
            </button>
          </form>
        </div>

        {/* Información adicional */}
        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">¿Cómo funciona?</h3>
          <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
            <li>Completa el formulario con los detalles de tu proyecto</li>
            <li>Los profesionales interesados te contactarán directamente</li>
            <li>Negocia precios y plazos con el profesional de tu elección</li>
            <li>¡Disfruta del servicio completado!</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
