'use client'

import { useState, useEffect } from 'react'
import { User, Settings, BarChart3, Eye, Phone, MessageCircle, Edit, Save, X } from 'lucide-react'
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
  categories: string
}

export default function DashboardPage() {
  const [professional, setProfessional] = useState<Professional | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<Partial<Professional>>({})
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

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
        console.error('Error loading professional data')
      }
    } catch (error) {
      console.error('Error loading professional data:', error)
    } finally {
      setLoading(false)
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
        alert('Perfil actualizado correctamente!')
      } else {
        const error = await response.json()
        console.error('Error saving changes:', error)
        alert('Error al guardar los cambios')
      }
    } catch (error) {
      console.error('Error saving changes:', error)
      alert('Error al guardar los cambios')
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
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="text-2xl font-bold text-blue-600">FreelancersBB</Link>
            <nav className="flex items-center space-x-6">
              <Link href="/profesionales" className="text-gray-700 hover:text-blue-600">Ver Profesionales</Link>
              <button 
                onClick={handleLogout}
                className="text-gray-700 hover:text-blue-600"
              >
                Cerrar Sesión
              </button>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl mx-auto mb-4">
                  {professional.name.charAt(0).toUpperCase()}
                </div>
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
                <button className="w-full flex items-center px-4 py-2 text-blue-600 bg-blue-50 rounded-lg">
                  <User size={20} className="mr-3" />
                  Mi Perfil
                </button>
                <button className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                  <BarChart3 size={20} className="mr-3" />
                  Estadísticas
                </button>
                <button className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                  <MessageCircle size={20} className="mr-3" />
                  Mensajes
                </button>
                <button className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg">
                  <Settings size={20} className="mr-3" />
                  Configuración
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <Eye className="text-blue-600 mr-3" size={24} />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Visualizaciones</p>
                    <p className="text-2xl font-bold text-gray-900">127</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <Phone className="text-green-600 mr-3" size={24} />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Contactos</p>
                    <p className="text-2xl font-bold text-gray-900">23</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center">
                  <MessageCircle className="text-orange-600 mr-3" size={24} />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Mensajes</p>
                    <p className="text-2xl font-bold text-gray-900">12</p>
                  </div>
                </div>
              </div>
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tarifa por hora</label>
                  {editing ? (
                    <input
                      type="number"
                      value={editForm.hourlyRate || ''}
                      onChange={(e) => handleInputChange('hourlyRate', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-900">${professional.hourlyRate}/hora</p>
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

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link 
                  href="/profesionales"
                  className="flex items-center justify-center px-4 py-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Eye size={20} className="mr-2" />
                  Ver mi perfil público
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
