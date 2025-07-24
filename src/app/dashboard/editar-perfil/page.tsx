'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/Input'

interface BasicInfo {
  name: string
  email: string
  phone: string
  description: string
  location: string
  hourlyRate: number
  experience: number
  categories: string[]
}

interface PortfolioItem {
  id: string
  image: string
  description: string
}

interface ProfileSettings {
  visibility: string
  allowDirectContact: boolean
  showLocation: boolean
  showHourlyRate: boolean
}

export default function EditarPerfil() {
  const [activeTab, setActiveTab] = useState('basico')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [professionalId, setProfessionalId] = useState('')
  
  // Estados para el portfolio
  const [showAddWorkModal, setShowAddWorkModal] = useState(false)
  const [newWork, setNewWork] = useState({ image: '', description: '' })

  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    name: '',
    email: '',
    phone: '',
    description: '',
    location: '',
    hourlyRate: 0,
    experience: 0,
    categories: []
  })

  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])

  const [profileSettings, setProfileSettings] = useState<ProfileSettings>({
    visibility: 'public',
    allowDirectContact: true,
    showLocation: true,
    showHourlyRate: true
  })

  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    
    if (!userId || userRole !== 'PROFESSIONAL') {
      window.location.href = '/login'
      return
    }

    loadProfileData()
    loadCategories()
  }, [])

  const loadProfileData = async () => {
    try {
      setLoading(true)
      const userId = localStorage.getItem('userId')
      
      // Primero obtener el professional ID usando el userId
      const profileResponse = await fetch(`/api/dashboard?userId=${userId}`)
      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        const profId = profileData.professional?.id
        
        if (profId) {
          setProfessionalId(profId)
          
          // Cargar datos del profesional usando su ID
          const response = await fetch(`/api/professional/${profId}`)
          if (response.ok) {
            const data = await response.json()
            setBasicInfo({
              name: data.name || '',
              email: data.email || '',
              phone: data.phone || '',
              description: data.description || '',
              location: data.location || '',
              hourlyRate: data.hourlyRate || 0,
              experience: data.experience || 0,
              categories: data.categories?.split(',') || []
            })

            // Portfolio simple (simulado por ahora)
            setPortfolio([
              {
                id: '1',
                image: '/api/placeholder/400/300',
                description: 'Página web moderna para empresa de marketing'
              }
            ])
          }
        }
      } else {
        throw new Error('Failed to fetch professional data')
      }
    } catch (error) {
      console.error('Error loading professional data:', error)
      // Mantener valores por defecto vacíos si falla
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      } else {
        throw new Error('Failed to fetch categories')
      }
    } catch (error) {
      console.error('Error loading categories:', error)
      setCategories([])
    }
  }

  const handleSaveBasicInfo = async () => {
    try {
      setSaving(true)
      
      if (!professionalId) {
        alert('Error: ID del profesional no encontrado')
        return
      }
      
      const userId = localStorage.getItem('userId')
      const response = await fetch(`/api/professional/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          professionalId: professionalId,
          ...basicInfo
        })
      })

      if (response.ok) {
        alert('Información actualizada exitosamente')
      } else {
        alert('Error al actualizar la información')
      }
    } catch (error) {
      console.error('Error saving basic info:', error)
      alert('Error al guardar los cambios')
    } finally {
      setSaving(false)
    }
  }

  const handleAddWork = () => {
    if (newWork.image && newWork.description) {
      const newPortfolioItem: PortfolioItem = {
        id: Date.now().toString(),
        image: newWork.image,
        description: newWork.description
      }
      setPortfolio([...portfolio, newPortfolioItem])
      setNewWork({ image: '', description: '' })
      setShowAddWorkModal(false)
      alert('Trabajo agregado exitosamente')
    } else {
      alert('Por favor completa todos los campos')
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setNewWork({ ...newWork, image: e.target?.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  const removeWork = (id: string) => {
    setPortfolio(portfolio.filter(item => item.id !== id))
    alert('Trabajo eliminado exitosamente')
  }

  const handleSaveProfileSettings = async () => {
    try {
      setSaving(true)
      
      if (!professionalId) {
        alert('Error: ID del profesional no encontrado')
        return
      }
      
      const userId = localStorage.getItem('userId')
      const response = await fetch(`/api/professional/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          professionalId: professionalId,
          settings: profileSettings
        })
      })

      if (response.ok) {
        alert('Configuraciones guardadas exitosamente')
      } else {
        alert('Error al guardar las configuraciones')
      }
    } catch (error) {
      console.error('Error saving profile settings:', error)
      alert('Error al guardar las configuraciones')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md">
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">Editar Perfil</h1>
            <p className="text-gray-600">Actualiza tu información profesional</p>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('basico')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'basico'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Información Básica
              </button>
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'portfolio'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Portfolio
              </button>
              <button
                onClick={() => setActiveTab('configuracion')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'configuracion'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Configuración
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="px-6 py-6">
            {activeTab === 'basico' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre completo
                    </label>
                    <Input
                      type="text"
                      value={basicInfo.name}
                      onChange={(e) => setBasicInfo({ ...basicInfo, name: e.target.value })}
                      placeholder="Tu nombre completo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <Input
                      type="email"
                      value={basicInfo.email}
                      onChange={(e) => setBasicInfo({ ...basicInfo, email: e.target.value })}
                      placeholder="tu@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <Input
                      type="tel"
                      value={basicInfo.phone}
                      onChange={(e) => setBasicInfo({ ...basicInfo, phone: e.target.value })}
                      placeholder="+54 9 291 123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ubicación
                    </label>
                    <Input
                      type="text"
                      value={basicInfo.location}
                      onChange={(e) => setBasicInfo({ ...basicInfo, location: e.target.value })}
                      placeholder="Bahía Blanca, Buenos Aires"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tarifa por hora (ARS)
                    </label>
                    <Input
                      type="number"
                      value={basicInfo.hourlyRate}
                      onChange={(e) => setBasicInfo({ ...basicInfo, hourlyRate: Number(e.target.value) })}
                      placeholder="5000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Años de experiencia
                    </label>
                    <Input
                      type="number"
                      value={basicInfo.experience}
                      onChange={(e) => setBasicInfo({ ...basicInfo, experience: Number(e.target.value) })}
                      placeholder="3"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción profesional
                  </label>
                  <textarea
                    value={basicInfo.description}
                    onChange={(e) => setBasicInfo({ ...basicInfo, description: e.target.value })}
                    rows={4}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe tus habilidades, experiencia y servicios que ofreces..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categorías de servicio
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={basicInfo.categories.includes(category.name)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setBasicInfo({
                                ...basicInfo,
                                categories: [...basicInfo.categories, category.name]
                              })
                            } else {
                              setBasicInfo({
                                ...basicInfo,
                                categories: basicInfo.categories.filter(cat => cat !== category.name)
                              })
                            }
                          }}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveBasicInfo}
                    disabled={saving}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'portfolio' && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Portfolio</h3>
                  <p className="text-gray-600 mb-6">Muestra tus mejores trabajos</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {portfolio.map((item) => (
                    <div key={item.id} className="bg-gray-50 rounded-lg p-4 relative">
                      <button
                        onClick={() => removeWork(item.id)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                      <div className="aspect-w-16 aspect-h-9 mb-3">
                        <img
                          src={item.image}
                          alt={item.description}
                          className="w-full h-32 object-cover rounded"
                        />
                      </div>
                      <p className="text-sm text-gray-700">{item.description}</p>
                    </div>
                  ))}
                </div>

                <div className="text-center">
                  <button 
                    onClick={() => setShowAddWorkModal(true)}
                    className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Agregar Trabajo
                  </button>
                </div>

                {/* Modal para agregar trabajo */}
                {showAddWorkModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                      <h3 className="text-lg font-semibold mb-4">Agregar Nuevo Trabajo</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Imagen del trabajo
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          />
                          {newWork.image && (
                            <div className="mt-2">
                              <img
                                src={newWork.image}
                                alt="Preview"
                                className="w-full h-32 object-cover rounded"
                              />
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Descripción del trabajo
                          </label>
                          <textarea
                            value={newWork.description}
                            onChange={(e) => setNewWork({ ...newWork, description: e.target.value })}
                            rows={3}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Describe este trabajo..."
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-3 mt-6">
                        <button
                          onClick={() => {
                            setShowAddWorkModal(false)
                            setNewWork({ image: '', description: '' })
                          }}
                          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleAddWork}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          Agregar
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'configuracion' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Configuración del Perfil</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Visibilidad del perfil
                    </label>
                    <select
                      value={profileSettings.visibility}
                      onChange={(e) => setProfileSettings({ ...profileSettings, visibility: e.target.value })}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="public">Público</option>
                      <option value="private">Privado</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={profileSettings.allowDirectContact}
                        onChange={(e) => setProfileSettings({ ...profileSettings, allowDirectContact: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Permitir contacto directo
                      </span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={profileSettings.showLocation}
                        onChange={(e) => setProfileSettings({ ...profileSettings, showLocation: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Mostrar ubicación
                      </span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={profileSettings.showHourlyRate}
                        onChange={(e) => setProfileSettings({ ...profileSettings, showHourlyRate: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Mostrar tarifa por hora
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveProfileSettings}
                    disabled={saving}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar Configuración'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-6 text-center">
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-md"
          >
            ← Volver al Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
