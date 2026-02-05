'use client'

import { useState, useEffect } from 'react'
import { Upload, CheckCircle, Star, CreditCard, Camera, X } from 'lucide-react'
import Link from 'next/link'
import { useNotification } from '@/components/NotificationProvider'
import { ZONES } from '@/lib/constants'

interface Category {
  id: string
  name: string
  icon: string
}

export default function ProfessionalRegistrationPage() {
  const { showSuccess, showError } = useNotification()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [isRestoredFromSession, setIsRestoredFromSession] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null)

  // Regex para celular argentino
  const validateArgentinePhone = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '')
    return /^(?:(?:00)?549?)?(?:11|[2368]\d)\d{8}$/.test(cleanPhone)
  }

  const getPasswordStrength = (pass: string) => {
    let strength = 0
    if (pass.length >= 6) strength += 1
    if (pass.length >= 10) strength += 1
    if (/[A-Z]/.test(pass)) strength += 1
    if (/[0-9]/.test(pass)) strength += 1
    return strength
  }

  const setDefaultCategories = () => {
    console.log('⚠️ Fallback: Usando categorías por defecto')
    const defaultCategories = [
      { id: 'cm5fzfngi00004d3nqeeg8i3c', name: 'Electricidad', icon: '⚡' },
      { id: 'cm5fzfngi00014d3n8yf2h1kr', name: 'Plomería', icon: '🔧' },
      { id: 'cm5fzfngi00024d3nqhjm9x8v', name: 'Albañilería', icon: '🧱' },
      { id: 'cm5fzfngi00034d3n3r5k7w2p', name: 'Carpintería', icon: '🪚' },
      { id: 'cm5fzfngi00044d3nxm8l6q9t', name: 'Pintura', icon: '🎨' },
      { id: 'cm5fzfngi00054d3ny9n4k2c8', name: 'Gas', icon: '🔥' },
      { id: 'cm5fzfngi00064d3nz3x7j8f1', name: 'Jardinería', icon: '🌱' },
      { id: 'cm5fzfngi00074d3nm7q9p5h4', name: 'Limpieza', icon: '🧽' },
      { id: 'cm5fzfngi00084d3naa1b2c3d', name: 'Instalación de AA', icon: '❄️' },
      { id: 'cm5fzfngi00094d3nbb2c3d4e', name: 'Cuidador de Mascotas', icon: '🐾' },
      { id: 'cm5fzfngi00104d3ncc3d4e5f', name: 'Arreglo de Heladeras', icon: '🧊' },
      { id: 'cm5fzfngi00114d3ndd4e5f6g', name: 'Cerrajería', icon: '🔑' },
      { id: 'cm5fzfngi00124d3nee5f6g7h', name: 'Diseño y Remodelaciones', icon: '🏠' },
      { id: 'cm5fzfngi00134d3nff6g7h8i', name: 'Fotografía', icon: '📸' },
      { id: 'cm5fzfngi00144d3ngg7h8i9j', name: 'Herrería', icon: '⚙️' },
      { id: 'cm5fzfngi00154d3nhh8i9j0k', name: 'Mudanzas', icon: '🚚' }
    ]
    setCategories(defaultCategories)
  }

  // Cargar categorías desde la API
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
        } else {
          // Si falla la API, usar categorías por defecto

          setDefaultCategories()
        }
      } catch (error) {
        console.error('Error loading categories:', error)
        // Si hay error, usar categorías por defecto
        setDefaultCategories()
      }
    }

    loadCategories()

    // Check if user came back from MercadoPago (account was already created)
    const savedSession = sessionStorage.getItem('registration_session')
    if (savedSession) {
      try {
        const sessionData = JSON.parse(savedSession)
        // Clear the session data
        sessionStorage.removeItem('registration_session')
        setIsRestoredFromSession(true)
        // Store email for display
        setFormData(prev => ({
          ...prev,
          email: sessionData.email || '',
          name: sessionData.name || ''
        }))
      } catch (error) {
        console.error('Error restoring session:', error)
        sessionStorage.removeItem('registration_session')
      }
    }
  }, [])

  const [formData, setFormData] = useState({
    // Información personal
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',

    // Información profesional
    categories: [] as string[],
    description: '',
    experience: 0,
    location: '',

    // Documentos y verificación
    documents: [] as File[],

    // Plan
    plan: 'basic'
  })

  const plans = [
    {
      id: 'basic',
      name: 'Plan Básico',
      price: 0,
      originalPrice: 0,
      features: [
        'Perfil básico',
        'Hasta 3 categorías',
        'Contacto directo de clientes',
        'Soporte por email'
      ]
    },
    {
      id: 'premium',
      name: 'Plan Premium',
      price: 6000,
      originalPrice: 10000,
      discountLabel: '🎉 40% OFF - Descuento por Lanzamiento',
      features: [
        'Perfil destacado',
        'Categorías ilimitadas',
        'Prioridad en búsquedas',
        'Portfolio ampliado',
        'Estadísticas avanzadas',
        'Soporte prioritario'
      ],
      badge: 'Más Popular'
    }
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target

    if (name === 'experience') {
      setFormData({
        ...formData,
        [name]: value ? parseInt(value) : 0
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  const handleCategoryToggle = (categoryId: string) => {
    if (formData.categories.includes(categoryId)) {
      const updatedCategories = formData.categories.filter(id => id !== categoryId)
      setFormData({
        ...formData,
        categories: updatedCategories
      })
    } else {
      if (formData.categories.length >= 3) {
        showError('Máximo 3 oficios permitidos')
        return
      }
      setFormData({
        ...formData,
        categories: [...formData.categories, categoryId]
      })
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({
        ...formData,
        documents: Array.from(e.target.files)
      })
    }
  }

  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setProfilePhoto(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setProfilePhotoPreview(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeProfilePhoto = () => {
    setProfilePhoto(null)
    setProfilePhotoPreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (step < 4) {
      // Validaciones por paso
      if (step === 1) {
        const newErrors: Record<string, string> = {}
        if (!formData.name) newErrors.name = 'Nombre es requerido'
        if (!formData.email) newErrors.email = 'Email es requerido'
        if (!formData.phone) {
          newErrors.phone = 'Teléfono es requerido'
        } else if (!validateArgentinePhone(formData.phone)) {
          newErrors.phone = 'Ingresa un número de celular argentino válido'
        }
        if (!formData.password) newErrors.password = 'Contraseña es requerida'
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Las contraseñas no coinciden'
        }

        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors)
          return
        }
      }

      if (step === 2) {
        const newErrors: Record<string, string> = {}
        if (formData.categories.length === 0) {
          newErrors.categories = 'Debe seleccionar al menos una categoría'
        }
        if (!formData.description || formData.description.length < 30) {
          newErrors.description = 'Descripción debe tener al menos 30 caracteres'
        }
        if (!formData.location) newErrors.location = 'Ubicación es requerida'

        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors)
          return
        }
      }

      if (step === 3) {
        const newErrors: Record<string, string> = {}
        if (formData.documents.length === 0) {
          newErrors.documents = 'Debes subir una foto de tu DNI (frente)'
          showError('Debes subir una foto de tu DNI (frente)')
        }

        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors)
          return
        }
      }

      setStep(step + 1)
    } else {
      // Validaciones finales antes del envío
      const finalErrors: Record<string, string> = {}

      // Validar email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        finalErrors.email = 'Por favor ingresa un email válido'
      }

      // Validar teléfono
      if (!validateArgentinePhone(formData.phone)) {
        finalErrors.phone = 'El teléfono debe ser un celular argentino válido'
      }

      // Validar contraseña
      if (formData.password.length < 6) {
        finalErrors.password = 'La contraseña debe tener al menos 6 caracteres'
      }

      // Validar campos requeridos
      if (!formData.name.trim()) finalErrors.name = 'Nombre es requerido'
      if (formData.categories.length === 0) finalErrors.categories = 'Debe seleccionar al menos una categoría'
      if (!formData.description.trim()) finalErrors.description = 'Descripción es requerida'
      if (!formData.location.trim()) finalErrors.location = 'Ubicación es requerida'
      if (!formData.plan) finalErrors.plan = 'Debe seleccionar un plan'
      if (formData.documents.length === 0) finalErrors.documents = 'Falta el documento'

      if (Object.keys(finalErrors).length > 0) {
        setErrors(finalErrors)
        showError('Por favor completa todos los campos correctamente. Revisa los errores marcados.')
        setIsSubmitting(false)
        return
      }

      // Enviar registro completo
      setIsSubmitting(true)

      try {
        const data = new FormData()
        data.append('name', formData.name)
        data.append('email', formData.email)
        data.append('phone', formData.phone)
        data.append('password', formData.password)
        data.append('description', formData.description)
        data.append('experience', formData.experience.toString())
        data.append('location', formData.location)
        data.append('plan', formData.plan)

        // Agregar categorías
        formData.categories.forEach(cat => data.append('categories', cat))

        // Agregar documento
        if (formData.documents.length > 0) {
          data.append('document', formData.documents[0])
        }

        // Agregar foto de perfil (opcional)
        if (profilePhoto) {
          data.append('profilePhoto', profilePhoto)
        }

        const response = await fetch('/api/register/professional', {
          method: 'POST',
          body: data
        })

        const responseData = await response.json()

        if (response.ok) {
          if (formData.plan === 'premium') {
            // Save session data before redirecting to MercadoPago
            const sessionData = {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
              confirmPassword: formData.confirmPassword,
              categories: formData.categories,
              description: formData.description,
              experience: formData.experience,
              location: formData.location,
              plan: formData.plan
            }
            sessionStorage.setItem('registration_session', JSON.stringify(sessionData))
            window.location.href = 'https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=7298a74d6ccf4daf96f45e637e7487c2'
          } else {
            // Clear any leftover session data for basic plan
            sessionStorage.removeItem('registration_session')
            showSuccess('¡Registro exitoso! Te contactaremos pronto para verificar tu cuenta.')
            // Redireccionar a página de éxito o login
            window.location.href = '/'
          }
        } else {
          if (responseData.details) {
            const newErrors: Record<string, string> = {}
            responseData.details.forEach((detail: any) => {
              newErrors[detail.field] = detail.message
            })
            setErrors(newErrors)
          } else {
            showError(responseData.error || 'Error en el registro')
          }
        }
      } catch (error) {
        console.error('Error:', error)
        showError('Error de conexión. Inténtalo de nuevo.')
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Información Personal</h2>
              <p className="text-gray-600">Comencemos con tus datos básicos</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre completo *</label>
                <input
                  type="text"
                  name="name"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.email}
                  onChange={handleInputChange}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                <p className="mt-1 text-xs text-gray-500">Ej: 11 1234 5678 (sin 0 ni 15)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña *</label>
                <input
                  type="password"
                  name="password"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.password}
                  onChange={handleInputChange}
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}

                {/* Indicador de fuerza de contraseña */}
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 h-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`flex-1 rounded-full transition-colors ${getPasswordStrength(formData.password) >= level
                            ? (getPasswordStrength(formData.password) <= 2 ? 'bg-yellow-400' : 'bg-green-500')
                            : 'bg-gray-200'
                            }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {getPasswordStrength(formData.password) < 2 ? 'Débil' : getPasswordStrength(formData.password) < 4 ? 'Buena' : 'Fuerte'}
                    </p>
                  </div>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar contraseña *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                />
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Foto de perfil opcional */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Foto de perfil (opcional)</label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {profilePhotoPreview ? (
                      <div className="relative">
                        <img
                          src={profilePhotoPreview}
                          alt="Vista previa"
                          className="w-20 h-20 rounded-full object-cover border-2 border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={removeProfilePhoto}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300">
                        <Camera className="text-gray-400" size={24} />
                      </div>
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhotoUpload}
                      className="hidden"
                      id="profile-photo-upload"
                    />
                    <label
                      htmlFor="profile-photo-upload"
                      className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      {profilePhotoPreview ? 'Cambiar foto' : 'Subir foto'}
                    </label>
                    <p className="text-xs text-gray-500 mt-1">Aparecerá en tu perfil público</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Información Profesional</h2>
              <p className="text-gray-600">Cuéntanos sobre tus servicios</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">Categorías de servicio *</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors bg-white ${formData.categories.includes(category.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={formData.categories.includes(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                    />
                    <span className="text-2xl mb-2">{category.icon}</span>
                    <span className="text-sm font-medium text-center text-gray-900">{category.name}</span>
                    {formData.categories.includes(category.id) && (
                      <CheckCircle className="absolute top-2 right-2 text-blue-500" size={16} />
                    )}
                  </label>
                ))}
              </div>
              {errors.categories && <p className="text-red-500 text-sm mt-2">{errors.categories}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Descripción de servicios *</label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="Describe tu experiencia, especialidades y qué servicios ofreces..."
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                value={formData.description}
                onChange={handleInputChange}
              />
              <p className="text-sm text-gray-500 mt-1">
                Mínimo 30 caracteres ({formData.description.length}/30)
              </p>
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Años de experiencia *</label>
                <input
                  type="number"
                  name="experience"
                  required
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.experience.toString()}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Zona de trabajo *</label>
                <select
                  name="location"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 ${errors.location ? 'border-red-500' : 'border-gray-300'
                    }`}
                  value={formData.location}
                  onChange={handleInputChange}
                >
                  <option value="">Seleccionar zona</option>
                  {ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
              </div>

            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Verificación</h2>
              <p className="text-gray-600">Sube documentos para verificar tu identidad</p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Subir documentos</h3>
              <p className="text-gray-600 mb-4">
                DNI, certificados profesionales, referencias de trabajos anteriores
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 cursor-pointer inline-block"
              >
                Seleccionar archivos
              </label>
              {formData.documents.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">
                    {formData.documents.length} archivo(s) seleccionado(s)
                  </p>
                </div>
              )}
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="text-blue-500 mr-3" size={20} />
                <div>
                  <h4 className="font-medium text-blue-900">¿Por qué verificamos?</h4>
                  <p className="text-blue-700 text-sm">
                    La verificación aumenta tu credibilidad y te ayuda a conseguir más clientes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Elige tu Plan</h2>
              <p className="text-gray-600">Selecciona el plan que mejor se adapte a tus necesidades</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative border-2 rounded-lg p-6 cursor-pointer transition-colors bg-white ${formData.plan === plan.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                  onClick={() => setFormData({ ...formData, plan: plan.id })}
                >
                  {plan.badge && (
                    <span className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      {plan.badge}
                    </span>
                  )}

                  <div className="text-center">
                    <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                    <div className="mt-2 mb-2">
                      {plan.originalPrice > 0 && plan.originalPrice !== plan.price && (
                        <span className="text-lg text-gray-400 line-through mr-2">${plan.originalPrice.toLocaleString('es-AR')}</span>
                      )}
                      <span className="text-3xl font-bold text-gray-900">${plan.price.toLocaleString('es-AR')}</span>
                      {plan.price > 0 && <span className="text-gray-600">/mes</span>}
                    </div>
                    {plan.discountLabel && (
                      <div className="text-sm font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full inline-block mb-2">
                        {plan.discountLabel}
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm text-gray-700">
                        <CheckCircle className="text-green-500 mr-2" size={16} />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {formData.plan === plan.id && (
                    <CheckCircle className="absolute top-4 right-4 text-blue-500" size={20} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="text-2xl font-bold text-blue-600">FreelancersBB</Link>
            <Link href="/" className="text-gray-700 hover:text-blue-600">← Volver al inicio</Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isRestoredFromSession ? (
          /* Show message when user returned from MercadoPago */
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-green-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">¡Tu cuenta ya fue creada!</h2>
            <p className="text-gray-600 mb-2">
              Hola <strong>{formData.name}</strong>, tu cuenta de profesional ha sido registrada exitosamente con el email <strong>{formData.email}</strong>.
            </p>
            <p className="text-gray-600 mb-6">
              Si decidiste no continuar con la suscripción Premium, no te preocupes. Tu cuenta está activa con el Plan Básico y puedes mejorar a Premium cuando quieras desde tu panel.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/login"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Iniciar Sesión
              </Link>
              <a
                href="https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=7298a74d6ccf4daf96f45e637e7487c2"
                className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Reintentar Suscripción Premium
              </a>
            </div>
            <p className="text-sm text-gray-500 mt-6">
              Te contactaremos pronto para verificar tu cuenta.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-8">
            {/* Progress bar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-center w-10 h-10 rounded-full ${i <= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}
                  >
                    {i < step ? <CheckCircle size={20} /> : i}
                  </div>
                ))}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
                ></div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {renderStep()}

              <div className="flex justify-between mt-8">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Anterior
                  </button>
                )}
                <button
                  type="submit"
                  className="ml-auto bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {step === 4 ? 'Completar Registro' : 'Siguiente'}
                </button>
              </div>

              {step === 1 && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    ¿Ya tienes cuenta?{' '}
                    <Link href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                      Inicia sesión aquí
                    </Link>
                  </p>
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
