'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Save, X, Plus, User, Camera } from 'lucide-react'
import { Header } from '@/components/Header'

interface PortfolioItem {
  id?: string
  image: string
  description: string
}

export default function EditProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('basica')
  
  // Información básica
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    email: '',
    phone: '',
    description: '',
    location: '',
    hourlyRate: 0,
    experience: 0,
    categories: [] as string[]
  })

  // Portfolio simple - solo fotos con descripción
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [newPortfolioItem, setNewPortfolioItem] = useState<PortfolioItem>({
    image: '',
    description: ''
  })

  const [professionalId, setProfessionalId] = useState<string | null>(null)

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
      const profileResponse = await fetch('/api/dashboard')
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
      }
    } catch (error) {
      console.error('Error loading profile:', error)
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
      }
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const handleSaveBasicInfo = async () => {
    try {
      setSaving(true)
      
      if (!professionalId) {
        alert('Error: ID del profesional no encontrado')
        return
      }
      
      const response = await fetch(`/api/professional/${professionalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(basicInfo)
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

  const addPortfolioItem = () => {
    if (newPortfolioItem.image && newPortfolioItem.description) {
      setPortfolio([...portfolio, { ...newPortfolioItem, id: Date.now().toString() }])
      setNewPortfolioItem({
        image: '',
        description: ''
      })
    }
  }

  const removePortfolioItem = (id: string) => {
    setPortfolio(portfolio.filter(item => item.id !== id))
  }

  const tabs = [
    { id: 'basica', label: 'Información Básica', icon: User },
    { id: 'portfolio', label: 'Portfolio', icon: Camera }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando perfil...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al Dashboard
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Editar Mi Perfil</h1>
          <p className="text-gray-600">Actualiza tu información y portfolio</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="mr-2" size={16} />
                    {tab.label}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Información Básica */}
            {activeTab === 'basica' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      value={basicInfo.name}
                      onChange={(e) => setBasicInfo({...basicInfo, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ubicación
                    </label>
                    <input
                      type="text"
                      value={basicInfo.location}
                      onChange={(e) => setBasicInfo({...basicInfo, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: Buenos Aires, Argentina"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={basicInfo.email}
                      onChange={(e) => setBasicInfo({...basicInfo, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      value={basicInfo.phone}
                      onChange={(e) => setBasicInfo({...basicInfo, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tarifa por hora (ARS)
                    </label>
                    <input
                      type="number"
                      value={basicInfo.hourlyRate}
                      onChange={(e) => setBasicInfo({...basicInfo, hourlyRate: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Años de experiencia
                    </label>
                    <input
                      type="number"
                      value={basicInfo.experience}
                      onChange={(e) => setBasicInfo({...basicInfo, experience: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción profesional
                  </label>
                  <textarea
                    value={basicInfo.description}
                    onChange={(e) => setBasicInfo({...basicInfo, description: e.target.value})}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe tu experiencia, especialidades y qué te hace único..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categorías de servicios
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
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
                                categories: basicInfo.categories.filter(c => c !== category.name)
                              })
                            }
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveBasicInfo}
                    disabled={saving}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50"
                  >
                    <Save className="mr-2" size={16} />
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </div>
            )}

            {/* Portfolio */}
            {activeTab === 'portfolio' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Mi Portfolio</h3>
                </div>

                {/* Fotos existentes */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {portfolio.map((item, index) => (
                    <div key={item.id || index} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="aspect-video bg-gray-100 flex items-center justify-center">
                        <Camera className="text-gray-400" size={32} />
                      </div>
                      <div className="p-3">
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        <button
                          onClick={() => removePortfolioItem(item.id!)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Agregar nueva foto */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Agregar nueva foto</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL de la imagen
                      </label>
                      <input
                        type="url"
                        value={newPortfolioItem.image}
                        onChange={(e) => setNewPortfolioItem({...newPortfolioItem, image: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://ejemplo.com/imagen.jpg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Descripción
                      </label>
                      <textarea
                        value={newPortfolioItem.description}
                        onChange={(e) => setNewPortfolioItem({...newPortfolioItem, description: e.target.value})}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Describe brevemente este trabajo..."
                      />
                    </div>

                    <button
                      onClick={addPortfolioItem}
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700"
                    >
                      <Plus className="mr-2" size={16} />
                      Agregar Foto
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
