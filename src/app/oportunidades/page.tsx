'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Clock, MapPin, DollarSign, Phone, Search, Briefcase, User, Tag } from 'lucide-react'
import { Header } from '@/components/Header'
import { useNotification } from '@/components/NotificationProvider'

interface ServiceRequest {
  id: string
  title: string
  description: string
  location: string
  budget: number | null
  urgency: string
  preferredContact: string
  createdAt: string
  category: {
    id: string
    name: string
    icon?: string
  }
  client: {
    name: string
    phone?: string
  }
}

export default function OpportunityListPage() {
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')
  const [budgetFilter, setBudgetFilter] = useState('')
  const { showError, showInfo } = useNotification()

  useEffect(() => {
    // Verificar autenticación
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')

    if (!userId || userRole !== 'PROFESSIONAL') {
      window.location.href = '/login'
      return
    }

    loadAllServiceRequests()
  }, [])

  const loadAllServiceRequests = async () => {
    try {
      setLoading(true)
      // Obtener el userId del profesional para filtrar por sus categorías
      const userId = localStorage.getItem('userId')
      const url = userId
        ? `/api/services?limit=50&professionalId=${userId}`
        : '/api/services?limit=50'
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setServiceRequests(data || [])
      } else {
        console.error('Error loading service requests')
      }
    } catch (error) {
      console.error('Error loading service requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'urgent':
      case 'high': return 'text-red-600 bg-red-50 border-red-200'
      case 'normal':
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'low': return 'text-green-600 bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getUrgencyText = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'urgent': return 'Urgente'
      case 'high': return 'Alta'
      case 'normal': return 'Normal'
      case 'medium': return 'Media'
      case 'low': return 'Baja'
      default: return 'No especificada'
    }
  }

  const formatBudget = (budget: number | null) => {
    if (!budget) return 'A convenir'
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(budget)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Filtrar oportunidades
  const filteredRequests = serviceRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.location.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesUrgency = !urgencyFilter || request.urgency.toLowerCase() === urgencyFilter.toLowerCase()

    const matchesBudget = !budgetFilter ||
      (budgetFilter === 'hasta-10000' && request.budget && request.budget <= 10000) ||
      (budgetFilter === '10000-30000' && request.budget && request.budget > 10000 && request.budget <= 30000) ||
      (budgetFilter === '30000-mas' && request.budget && request.budget > 30000) ||
      (budgetFilter === 'a-convenir' && !request.budget)

    return matchesSearch && matchesUrgency && matchesBudget
  })

  const handleContactClient = (request: ServiceRequest) => {
    // Verificar que el usuario esté autenticado
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')

    if (!userId) {
      showError('Debes iniciar sesión para contactar clientes')
      window.location.href = '/login'
      return
    }

    if (userRole !== 'PROFESSIONAL') {
      showError('Solo los profesionales pueden contactar clientes')
      return
    }

    const message = `Hola! Vi tu solicitud de "${request.title}" en FreelancersBB y me interesa ayudarte. ¿Podemos conversar sobre el proyecto?`
    const phone = request.client?.phone
    if (!phone) {
      showError('El cliente no tiene número de teléfono registrado')
      return
    }
    const whatsappUrl = `https://wa.me/549${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header con navegación */}
        <div className="mb-8">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al Dashboard
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Oportunidades para Ti</h1>
              <p className="text-gray-600">Trabajos disponibles en tu rubro profesional</p>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <Briefcase className="mr-2" size={16} />
              {filteredRequests.length} oportunidades disponibles
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros de búsqueda</h3>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Búsqueda por texto */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar por título, descripción o ubicación..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Filtro por urgencia */}
            <div>
              <select
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todas las urgencias</option>
                <option value="urgent">Urgente</option>
                <option value="high">Alta</option>
                <option value="normal">Normal</option>
                <option value="low">Baja</option>
              </select>
            </div>

            {/* Filtro por presupuesto */}
            <div>
              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todos los presupuestos</option>
                <option value="hasta-10000">Hasta $10.000</option>
                <option value="10000-30000">$10.000 - $30.000</option>
                <option value="30000-mas">Más de $30.000</option>
                <option value="a-convenir">A convenir</option>
              </select>
            </div>
          </div>

          {/* Botón limpiar filtros */}
          {(searchTerm || urgencyFilter || budgetFilter) && (
            <div className="mt-4">
              <button
                onClick={() => {
                  setSearchTerm('')
                  setUrgencyFilter('')
                  setBudgetFilter('')
                }}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Limpiar todos los filtros
              </button>
            </div>
          )}
        </div>

        {/* Lista de oportunidades */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando oportunidades...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {serviceRequests.length === 0 ? 'No hay oportunidades disponibles' : 'No se encontraron oportunidades'}
            </h3>
            <p className="text-gray-600">
              {serviceRequests.length === 0
                ? 'Vuelve más tarde para ver nuevas oportunidades de trabajo.'
                : 'Intenta ajustar tus filtros de búsqueda.'
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredRequests.map((request) => (
              <div key={request.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-xl font-semibold text-gray-900">{request.title}</h3>
                      <span className="px-2 py-1 text-xs font-medium rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                        {request.category?.icon} {request.category?.name || 'Sin categoría'}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getUrgencyColor(request.urgency)}`}>
                        {getUrgencyText(request.urgency)}
                      </span>
                    </div>

                    <p className="text-gray-600 mb-3">{request.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <User className="mr-1" size={16} />
                        {request.client?.name || 'Cliente anónimo'}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="mr-1" size={16} />
                        {request.location}
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="mr-1" size={16} />
                        {formatBudget(request.budget)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1" size={16} />
                        {formatDate(request.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* === SECCIÓN DE BOTONES REDISEÑADA === */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Medio de contacto: <span className="font-semibold text-gray-800">{request.preferredContact}</span>
                    </div>
                    {/* ÚNICO BOTÓN DE ACCIÓN - CONTACTO DIRECTO */}
                    <div className="flex">
                      <button
                        type="button"
                        onClick={() => handleContactClient(request)}
                        className="inline-flex items-center px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all duration-200"
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Contactar por WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Contador */}
        {filteredRequests.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              Mostrando {filteredRequests.length} de {serviceRequests.length} oportunidades
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
