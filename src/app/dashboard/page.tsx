'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { User, Settings, Eye, Phone, MessageCircle, Edit, Save, X, Briefcase, Clock, MapPin, DollarSign, Check, Crown, Star } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useNotification } from '@/components/NotificationProvider'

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
  profileImage?: string | null
  categories: string
  totalJobs?: number
  rating?: number
  reviewCount?: number
}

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
    name: string
    icon: string
  }
  client: {
    name: string
    phone?: string
  }
}

function DashboardContent() {
  const [professional, setProfessional] = useState<Professional | null>(null)
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<Partial<Professional>>({})
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const { showSuccess, showError } = useNotification()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams?.get('tab') || 'overview')

  useEffect(() => {
    // Verificar autenticación
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')

    if (!userId || userRole !== 'PROFESSIONAL') {
      // Redirigir al login si no está autenticado
      window.location.href = '/login'
      return
    }

    setCurrentUserId(userId)
    loadProfessionalData(userId)
    loadServiceRequests(userId)
  }, [])

  const loadProfessionalData = async (userId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/dashboard?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setProfessional(data)
        setEditForm(data)
      } else {
        throw new Error('Failed to fetch professional data')
      }
    } catch (error) {
      console.error('Error loading professional data:', error)
      setProfessional(null)
      setEditForm({})
    } finally {
      setLoading(false)
    }
  }

  const loadServiceRequests = async (userId: string) => {
    try {
      setLoadingRequests(true)
      // Filtrar por las categorías del profesional
      const response = await fetch(`/api/services?status=OPEN&limit=5&professionalId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setServiceRequests(data)
      } else {
        throw new Error('Failed to fetch service requests')
      }
    } catch (error) {
      console.error('Error loading service requests:', error)
      setServiceRequests([])
    } finally {
      setLoadingRequests(false)
    }
  }

  const handleEdit = () => {
    setEditing(true)
    setEditForm(professional || {})
  }

  const handleSave = async () => {
    if (!currentUserId) return

    try {
      const response = await fetch('/api/dashboard', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUserId,
          ...editForm
        })
      })

      if (response.ok) {
        const updatedData = await response.json()
        setProfessional(updatedData)
        setEditing(false)
        showSuccess('Perfil actualizado correctamente!')
      } else {
        const error = await response.json()
        console.error('Error saving changes:', error)
        showError('Error al guardar los cambios')
      }
    } catch (error) {
      console.error('Error saving changes:', error)
      showError('Error al guardar los cambios')
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setEditForm(professional || {})
  }

  const handleInputChange = (field: keyof Professional, value: string | number) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleLogout = () => {
    localStorage.removeItem('userId')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userName')
    window.location.href = '/login'
  }

  const handleContactClient = (request: ServiceRequest) => {
    const message = `Hola! Vi tu solicitud de "${request.title}" en FreelancersBB y me interesa ayudarte. ¿Podemos conversar sobre el proyecto?`
    const phone = request.client?.phone
    if (!phone) {
      showError('El cliente no tiene número de teléfono registrado')
      return
    }
    const whatsappUrl = `https://wa.me/549${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  const handleUpgrade = () => {
    window.location.href = 'https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=7298a74d6ccf4daf96f45e637e7487c2'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando tu perfil...</p>
        </div>
      </div>
    )
  }

  if (!professional) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Perfil no encontrado</h2>
          <p className="text-gray-600 mb-6">No se pudo cargar tu información de profesional.</p>
          <Link href="/registro-profesional" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Registrarse como Profesional
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-center mb-6">
                {professional.profileImage ? (
                  <div className="w-20 h-20 rounded-full mx-auto mb-4 overflow-hidden">
                    <Image
                      src={professional.profileImage}
                      alt={professional.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl mx-auto mb-4">
                    {professional.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <h2 className="text-xl font-bold text-gray-900">{professional.name}</h2>
                <p className="text-blue-600">{professional.categories}</p>
                <div className="flex items-center justify-center mt-2">
                  {professional.verified && (
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                      ✓ Verificado
                    </span>
                  )}
                  {professional.isPremium && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full ml-2">
                      ⭐ Premium
                    </span>
                  )}
                </div>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg ${activeTab === 'overview' ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <User size={20} className="mr-3" />
                  Mi Perfil
                </button>
                <button
                  onClick={() => setActiveTab('plans')}
                  className={`w-full flex items-center px-4 py-2 rounded-lg ${activeTab === 'plans' ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Crown size={20} className="mr-3" />
                  Planes y Membresía
                </button>

                <Link href="/mensajes" className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                  <MessageCircle size={20} className="mr-3" />
                  Mensajes
                </Link>
                <Link href="/configuracion" className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                  <Settings size={20} className="mr-3" />
                  Configuración
                </Link>
                <hr className="my-2" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <svg className="mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Cerrar Sesión
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">

            {activeTab === 'overview' && (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center">
                      <Eye className="text-blue-600 mr-3" size={24} />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Visualizaciones</p>
                        <p className="text-2xl font-bold text-gray-900">{professional.totalJobs || 0}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center">
                      <Phone className="text-green-600 mr-3" size={24} />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Contactos</p>
                        <p className="text-2xl font-bold text-gray-900">{professional.reviewCount || 0}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center">
                      <Star className="text-orange-600 mr-3" size={24} />
                      <div>
                        <p className="text-sm font-medium text-gray-600">Calificación</p>
                        <p className="text-2xl font-bold text-gray-900">{professional.rating ? professional.rating.toFixed(1) : 0}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nuevas Oportunidades */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Briefcase className="mr-2" size={20} />
                      Nuevas Oportunidades
                    </h3>
                    <Link
                      href="/oportunidades"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Ver todas
                    </Link>
                  </div>

                  {loadingRequests ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                      <p className="text-gray-600 text-sm">Cargando oportunidades...</p>
                    </div>
                  ) : serviceRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <Briefcase className="mx-auto text-gray-400 mb-3" size={48} />
                      <p className="text-gray-600 mb-2">No hay nuevas oportunidades</p>
                      <p className="text-sm text-gray-500">Las solicitudes de trabajo aparecerán aquí</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {serviceRequests.map((request) => (
                        <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <div className="flex items-center mb-2">
                                <span className="text-2xl mr-2">{request.category.icon}</span>
                                <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                  {request.category.name}
                                </span>
                                {request.urgency === 'URGENT' && (
                                  <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                                    URGENTE
                                  </span>
                                )}
                                {request.urgency === 'HIGH' && (
                                  <span className="ml-2 text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                    ALTA
                                  </span>
                                )}
                              </div>
                              <h4 className="font-semibold text-gray-900 mb-2">{request.title}</h4>
                              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{request.description}</p>

                              <div className="flex items-center text-sm text-gray-500 space-x-4">
                                <div className="flex items-center">
                                  <MapPin size={14} className="mr-1" />
                                  {request.location}
                                </div>
                                <div className="flex items-center">
                                  <Clock size={14} className="mr-1" />
                                  {new Date(request.createdAt).toLocaleDateString()}
                                </div>
                                {request.budget && (
                                  <div className="flex items-center">
                                    <DollarSign size={14} className="mr-1" />
                                    ${request.budget.toLocaleString()}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex justify-end ml-4">
                              <button
                                onClick={() => handleContactClient(request)}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                              >
                                Contactar
                              </button>
                            </div>
                          </div>

                          <div className="border-t pt-3">
                            <p className="text-xs text-gray-500">
                              Solicitado por <span className="font-medium">{request.client.name}</span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {serviceRequests.length > 0 && (
                    <div className="text-center mt-4">
                      <Link
                        href="/oportunidades"
                        className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Ver todas las oportunidades
                        <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Profile Information */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Información del Perfil</h3>
                    {!editing ? (
                      <button
                        onClick={handleEdit}
                        className="flex items-center text-blue-600 hover:text-blue-700"
                      >
                        <Edit size={16} className="mr-1" />
                        Editar
                      </button>
                    ) : (
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSave}
                          className="flex items-center text-green-600 hover:text-green-700"
                        >
                          <Save size={16} className="mr-1" />
                          Guardar
                        </button>
                        <button
                          onClick={handleCancel}
                          className="flex items-center text-gray-600 hover:text-gray-700"
                        >
                          <X size={16} className="mr-1" />
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nombre</label>
                      {editing ? (
                        <input
                          type="text"
                          value={editForm.name || ''}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <p className="text-gray-900">{professional.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      {editing ? (
                        <input
                          type="email"
                          value={editForm.email || ''}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <p className="text-gray-900">{professional.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                      {editing ? (
                        <input
                          type="tel"
                          value={editForm.phone || ''}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <p className="text-gray-900">{professional.phone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Años de experiencia</label>
                      {editing ? (
                        <input
                          type="number"
                          value={editForm.experience || ''}
                          onChange={(e) => handleInputChange('experience', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <p className="text-gray-900">{professional.experience} años</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Ubicación</label>
                      {editing ? (
                        <select
                          value={editForm.location || ''}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="centro">Centro</option>
                          <option value="villa-mitre">Villa Mitre</option>
                          <option value="palihue">Palihue</option>
                          <option value="spurr">Spurr</option>
                          <option value="universitario">Universitario</option>
                          <option value="barrio-norte">Barrio Norte</option>
                          <option value="toda-la-ciudad">Toda la ciudad</option>
                        </select>
                      ) : (
                        <p className="text-gray-900 capitalize">{professional.location.replace('-', ' ')}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                    {editing ? (
                      <textarea
                        value={editForm.description || ''}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <p className="text-gray-900">{professional.description}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'plans' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Planes y Membresía</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Plan Gratuito */}
                  <div className="border border-gray-200 rounded-xl p-6 flex flex-col">
                    <div className="mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">Plan Básico</h4>
                      <p className="text-3xl font-bold text-gray-900 mt-2">$0<span className="text-sm text-gray-500 font-normal">/mes</span></p>
                    </div>
                    <ul className="space-y-3 mb-8 flex-1">
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Perfil profesional básico
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Hasta 3 fotos en portfolio
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Recepción de mensajes
                      </li>
                      <li className="flex items-center text-gray-400">
                        <X size={18} className="mr-2" />
                        Sin distintivo de verificado
                      </li>
                      <li className="flex items-center text-gray-400">
                        <X size={18} className="mr-2" />
                        Posicionamiento estándar
                      </li>
                    </ul>
                    <button
                      disabled={true}
                      className="w-full py-2 px-4 bg-gray-100 text-gray-500 rounded-lg font-medium cursor-not-allowed"
                    >
                      Plan Actual
                    </button>
                  </div>

                  {/* Plan Premium */}
                  <div className="border-2 border-blue-500 rounded-xl p-6 flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      RECOMENDADO
                    </div>
                    <div className="mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">Plan Premium</h4>
                      <div className="mt-2">
                        <span className="text-lg text-gray-400 line-through mr-2">$10,000</span>
                        <span className="text-3xl font-bold text-gray-900">$6,000<span className="text-sm text-gray-500 font-normal">/mes</span></span>
                      </div>
                      <div className="text-sm font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full inline-block mt-2">
                        🎉 40% OFF - Descuento por Lanzamiento
                      </div>
                    </div>
                    <ul className="space-y-3 mb-8 flex-1">
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Todo lo del Plan Básico
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        <strong>Badge de Verificado y Premium</strong>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Portfolio ilimitado
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Posicionamiento prioritario en búsquedas
                      </li>
                      <li className="flex items-center text-gray-600">
                        <Check size={18} className="text-green-500 mr-2" />
                        Soporte prioritario 24/7
                      </li>
                    </ul>
                    {professional.isPremium ? (
                      <button
                        disabled={true}
                        className="w-full py-2 px-4 bg-green-100 text-green-700 rounded-lg font-medium flex items-center justify-center"
                      >
                        <Check size={20} className="mr-2" />
                        Activo
                      </button>
                    ) : (
                      <button
                        onClick={handleUpgrade}
                        className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
                      >
                        Mejorar a Premium
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                  href="/profesionales"
                  className="flex items-center justify-center px-4 py-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Eye size={20} className="mr-2" />
                  Ver mi perfil público
                </Link>
                <Link
                  href="/dashboard/editar-perfil"
                  className="flex items-center justify-center px-4 py-3 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"
                >
                  <Edit size={20} className="mr-2" />
                  Editar mi perfil
                </Link>
                <button className="flex items-center justify-center px-4 py-3 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                  <MessageCircle size={20} className="mr-2" />
                  Enviar mensaje de prueba
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
