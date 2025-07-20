'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Star, MapPin, Clock, Phone, MessageCircle, Share2, Camera, CheckCircle, Calendar } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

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
  joinedDate: string
}

interface Review {
  id: string
  clientName: string
  rating: number
  comment: string
  date: string
  service: string
}

export default function ProfessionalProfilePage() {
  const params = useParams()
  const professionalId = params.id as string
  
  const [professional, setProfessional] = useState<Professional | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [showContactForm, setShowContactForm] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
    clientName: '',
    clientEmail: '',
    serviceDescription: ''
  })

  useEffect(() => {
    if (professionalId) {
      loadProfessionalData()
    }
  }, [professionalId])

  const loadProfessionalData = async () => {
    try {
      setLoading(true)
      
      // Cargar datos del profesional
      const response = await fetch(`/api/professional/${professionalId}`)
      if (response.ok) {
        const data = await response.json()
        setProfessional(data)
      }

      // Cargar reseñas reales
      const reviewsResponse = await fetch(`/api/professional/${professionalId}/reviews`)
      if (reviewsResponse.ok) {
        const reviewsData = await reviewsResponse.json()
        setReviews(reviewsData.reviews)
      }

    } catch (error) {
      console.error('Error loading professional data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share && professional) {
      try {
        await navigator.share({
          title: `${professional.name} - FreelancersBB`,
          text: `Conoce a ${professional.name}, profesional en ${professional.categories} en Bahía Blanca`,
          url: window.location.href
        })
      } catch (error) {
        // Fallback: copiar al portapapeles
        navigator.clipboard.writeText(window.location.href)
        alert('Enlace copiado al portapapeles')
      }
    } else {
      // Fallback: copiar al portapapeles
      navigator.clipboard.writeText(window.location.href)
      alert('Enlace copiado al portapapeles')
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!reviewForm.clientName.trim() || reviewForm.rating < 1 || reviewForm.rating > 5) {
      alert('Por favor completa todos los campos requeridos')
      return
    }

    try {
      setSubmittingReview(true)
      
      const response = await fetch(`/api/professional/${professionalId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reviewForm)
      })

      if (response.ok) {
        const data = await response.json()
        
        // Agregar nueva reseña a la lista
        setReviews(prevReviews => [data.review, ...prevReviews])
        
        // Limpiar formulario
        setReviewForm({
          rating: 5,
          comment: '',
          clientName: '',
          clientEmail: '',
          serviceDescription: ''
        })
        
        setShowReviewForm(false)
        alert('¡Reseña enviada exitosamente!')
        
        // Recargar datos del profesional para actualizar estadísticas
        loadProfessionalData()
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Error al enviar la reseña')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Error al enviar la reseña')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    )
  }

  if (!professional) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profesional no encontrado</h2>
          <p className="text-gray-600 mb-6">El perfil que buscas no existe o ha sido eliminado.</p>
          <Link href="/profesionales" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Ver todos los profesionales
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
            <div className="flex items-center space-x-4">
              <Link href="/profesionales" className="flex items-center text-gray-700 hover:text-blue-600">
                <ArrowLeft size={20} className="mr-2" />
                Volver a profesionales
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              
              {/* Profile Header */}
              <div className="text-center mb-6">
                <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-3xl mx-auto mb-4">
                  {professional.name.charAt(0).toUpperCase()}
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{professional.name}</h1>
                <p className="text-blue-600 font-medium">{professional.categories}</p>
                
                <div className="flex items-center justify-center mt-2 space-x-2">
                  {professional.verified && (
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full flex items-center">
                      <CheckCircle size={12} className="mr-1" />
                      Verificado
                    </span>
                  )}
                  {professional.isPremium && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                      ⭐ Premium
                    </span>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center justify-center mb-6">
                <div className="flex items-center">
                  <Star className="text-yellow-500 mr-1" size={20} fill="currentColor" />
                  <span className="text-xl font-bold text-gray-900">{professional.rating.toFixed(1)}</span>
                  <span className="text-gray-500 ml-2">({professional.reviewCount} reseñas)</span>
                </div>
              </div>

              {/* Quick Info */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center text-gray-600">
                  <MapPin size={16} className="mr-3 text-gray-400" />
                  <span className="capitalize">{professional.location.replace('-', ' ')}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Clock size={16} className="mr-3 text-gray-400" />
                  <span>{professional.experience} años de experiencia</span>
                </div>
                {professional.hourlyRate && (
                  <div className="flex items-center text-gray-600">
                    <span className="text-2xl font-bold text-blue-600">${professional.hourlyRate}</span>
                    <span className="text-gray-500 ml-1">/hora</span>
                  </div>
                )}
                <div className="flex items-center text-gray-600">
                  <Calendar size={16} className="mr-3 text-gray-400" />
                  <span>En FreelancersBB desde {new Date(professional.joinedDate || '2025-01-01').getFullYear()}</span>
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="space-y-3">
                <a 
                  href={`https://wa.me/54${professional.phone}?text=Hola ${professional.name}, vi tu perfil en FreelancersBB y me interesa contactarte`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center font-medium"
                >
                  <MessageCircle size={20} className="mr-2" />
                  Contactar por WhatsApp
                </a>
                
                <a 
                  href={`tel:${professional.phone}`}
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-medium"
                >
                  <Phone size={20} className="mr-2" />
                  Llamar ahora
                </a>

                <button 
                  onClick={() => setShowContactForm(true)}
                  className="w-full border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center font-medium"
                >
                  Enviar mensaje
                </button>

                <button 
                  onClick={() => setShowReviewForm(true)}
                  className="w-full bg-yellow-500 text-white px-4 py-3 rounded-lg hover:bg-yellow-600 transition-colors flex items-center justify-center font-medium"
                >
                  <Star size={16} className="mr-2" />
                  Escribir reseña
                </button>

                <button 
                  onClick={handleShare}
                  className="w-full border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center font-medium"
                >
                  <Share2 size={16} className="mr-2" />
                  Compartir perfil
                </button>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-2">
            
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'overview'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Información General
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'reviews'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Reseñas ({professional.reviewCount})
                  </button>
                  <button
                    onClick={() => setActiveTab('portfolio')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'portfolio'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Portfolio
                  </button>
                </nav>
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Sobre mí</h3>
                      <p className="text-gray-600 leading-relaxed">{professional.description}</p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Servicios que ofrezco</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-gray-200 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-2">{professional.categories}</h4>
                          <p className="text-sm text-gray-600">Instalaciones, reparaciones y mantenimiento</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Información adicional</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Experiencia:</span>
                          <span className="text-gray-600 ml-2">{professional.experience} años</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Zona de trabajo:</span>
                          <span className="text-gray-600 ml-2 capitalize">{professional.location.replace('-', ' ')}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Disponibilidad:</span>
                          <span className="text-green-600 ml-2">Disponible</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Respuesta:</span>
                          <span className="text-gray-600 ml-2">En menos de 2 horas</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Reseñas de clientes</h3>
                      <div className="text-sm text-gray-500">
                        {reviews.length} reseñas
                      </div>
                    </div>

                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-medium text-sm mr-3">
                                {review.clientName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{review.clientName}</p>
                                <p className="text-sm text-gray-500">{review.service}</p>
                              </div>
                            </div>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={16}
                                  className={i < review.rating ? 'text-yellow-500' : 'text-gray-300'}
                                  fill="currentColor"
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-600 mb-2">{review.comment}</p>
                          <p className="text-sm text-gray-500">{new Date(review.date).toLocaleDateString('es-ES')}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Portfolio Tab */}
                {activeTab === 'portfolio' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Trabajos realizados</h3>
                    </div>

                    <div className="text-center py-12">
                      <Camera className="mx-auto text-gray-400 mb-4" size={48} />
                      <h4 className="text-lg font-medium text-gray-900 mb-2">Portfolio en construcción</h4>
                      <p className="text-gray-600">
                        {professional.name} aún no ha subido fotos de sus trabajos.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Escribir reseña para {professional.name}</h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre *</label>
                <input 
                  type="text" 
                  required
                  value={reviewForm.clientName}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, clientName: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu email (opcional)</label>
                <input 
                  type="email" 
                  value={reviewForm.clientEmail}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, clientEmail: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Calificación *</label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                      className={`w-8 h-8 ${star <= reviewForm.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                    >
                      <Star size={24} fill="currentColor" />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">({reviewForm.rating} estrella{reviewForm.rating !== 1 ? 's' : ''})</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Servicio realizado</label>
                <input 
                  type="text" 
                  value={reviewForm.serviceDescription}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, serviceDescription: e.target.value }))}
                  placeholder="Ej: Instalación eléctrica, reparación de plomería..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu comentario</label>
                <textarea 
                  rows={4} 
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                  placeholder="Describe tu experiencia con este profesional..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowReviewForm(false)}
                  disabled={submittingReview}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {submittingReview ? 'Enviando...' : 'Enviar reseña'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact Form Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Enviar mensaje a {professional.name}</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre</label>
                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu teléfono</label>
                <input type="tel" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje</label>
                <textarea rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Describe el trabajo que necesitas..."></textarea>
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={() => setShowContactForm(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Enviar mensaje
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
