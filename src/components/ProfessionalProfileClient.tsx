'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Star, MapPin, Clock, Phone, MessageCircle, Share2, Camera, CheckCircle, Calendar } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useNotification } from '@/components/NotificationProvider'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { VerificationBadge } from '@/components/VerificationBadge'

interface Professional {
    id: string
    userId: string
    name: string
    email: string
    phone: string
    description: string
    experience: number
    location: string
    profileImage?: string | null

    isPremium: boolean
    verified: boolean
    rating: number
    reviewCount: number
    categories: string
    joinedDate: string
    settings?: {
        showEmergencyService?: boolean
        emergencyRate?: number
        showAvailability?: boolean
        workingHours?: string
        coverageArea?: string
        showAdditionalInfo?: boolean
        freeEstimate?: boolean
        writtenGuarantee?: boolean
        materialsIncluded?: boolean
        paymentOnDelivery?: boolean
        availabilityStatus?: 'available' | 'busy' | 'unavailable'
    }
}

interface Review {
    id: string
    clientName: string
    rating: number
    comment: string
    date: string
    service: string
}

interface PortfolioItem {
    id: string
    title: string
    image: string
    description: string
}

export function ProfessionalProfileClient() {
    const params = useParams()
    const professionalId = params.id as string

    const [professional, setProfessional] = useState<Professional | null>(null)
    const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('overview')

    // Chat state
    const [showChat, setShowChat] = useState(false)
    const [chatId, setChatId] = useState<string | null>(null)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [currentUserName, setCurrentUserName] = useState<string>('')

    const [showReviewForm, setShowReviewForm] = useState(false)
    const { showSuccess, showError, showInfo } = useNotification()
    const [submittingReview, setSubmittingReview] = useState(false)
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        comment: '',
        clientName: '',
        serviceDescription: ''
    })

    useEffect(() => {
        const userId = localStorage.getItem('userId')
        const userName = localStorage.getItem('userName')
        setCurrentUserId(userId)
        if (userName) {
            setCurrentUserName(userName)
            setReviewForm(prev => ({ ...prev, clientName: userName }))
        }
    }, [])

    const loadProfessionalData = useCallback(async () => {
        try {
            setLoading(true)

            // Cargar datos del profesional
            const response = await fetch(`/api/professional/${professionalId}`)
            if (response.ok) {
                const data = await response.json()
                setProfessional(data)

                // Cargar portfolio desde los datos del profesional
                if (data.portfolio) {
                    try {
                        const portfolioData = JSON.parse(data.portfolio)
                        setPortfolio(portfolioData)
                    } catch (error) {
                        console.error('Error parsing portfolio data:', error)
                        setPortfolio([])
                    }
                } else {
                    setPortfolio([])
                }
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
    }, [professionalId])

    useEffect(() => {
        if (professionalId) {
            loadProfessionalData()
        }
    }, [professionalId, loadProfessionalData])

    const handleStartChat = async () => {
        if (!currentUserId) {
            showInfo('Debes iniciar sesión para enviar mensajes')
            return
        }

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': currentUserId
                },
                body: JSON.stringify({
                    professionalId: professional?.id
                })
            })

            if (response.ok) {
                const chat = await response.json()
                setChatId(chat.id)
                setShowChat(true)
            } else {
                showError('Error al iniciar el chat')
            }
        } catch (error) {
            console.error('Error starting chat:', error)
            showError('Error al iniciar el chat')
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
                showInfo('Enlace copiado al portapapeles')
            }
        } else {
            // Fallback: copiar al portapapeles
            navigator.clipboard.writeText(window.location.href)
            showInfo('Enlace copiado al portapapeles')
        }
    }

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!reviewForm.clientName.trim() || reviewForm.rating < 1 || reviewForm.rating > 5) {
            showError('Por favor completa todos los campos requeridos')
            return
        }

        if (!currentUserId) {
            showError('Debes iniciar sesión para dejar una reseña')
            return
        }

        try {
            setSubmittingReview(true)

            const response = await fetch(`/api/professional/${professionalId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...reviewForm,
                    userId: currentUserId
                })
            })

            if (response.ok) {
                const data = await response.json()

                // Agregar nueva reseña a la lista
                setReviews(prevReviews => [data.review, ...prevReviews])

                // Limpiar formulario
                setReviewForm({
                    rating: 5,
                    comment: '',
                    clientName: currentUserName,
                    serviceDescription: ''
                })

                setShowReviewForm(false)
                showSuccess('¡Reseña enviada exitosamente!')

                // Recargar datos del profesional para actualizar estadísticas
                loadProfessionalData()
            } else {
                const errorData = await response.json()
                showError(errorData.error || 'Error al enviar la reseña')
            }
        } catch (error) {
            console.error('Error submitting review:', error)
            showError('Error al enviar la reseña')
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
                            <div className="text-center mb-6 relative">
                                <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-3xl mx-auto mb-4 relative overflow-hidden">
                                    {professional.profileImage ? (
                                        <img
                                            src={professional.profileImage}
                                            alt={professional.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        professional.name.charAt(0).toUpperCase()
                                    )}

                                    {/* Availability Badge */}
                                    <div className={`absolute -top-2 -right-2 px-2 py-1 rounded-full text-xs font-medium border shadow-sm ${professional.settings?.availabilityStatus === 'available' || !professional.settings?.availabilityStatus ? 'bg-green-100 text-green-700 border-green-200' :
                                        professional.settings?.availabilityStatus === 'busy' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                            'bg-red-100 text-red-700 border-red-200'
                                        }`}>
                                        {professional.settings?.availabilityStatus === 'available' || !professional.settings?.availabilityStatus ? 'Disponible' :
                                            professional.settings?.availabilityStatus === 'busy' ? 'Ocupado' : 'No disponible'}
                                    </div>
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900">{professional.name}</h1>
                                <div className="flex flex-wrap justify-center gap-2 mb-2">
                                    {professional.categories.split(', ').map((cat, index) => (
                                        <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium border border-blue-100">
                                            {cat}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center justify-center mt-2 space-x-2">
                                    {professional.verified && (
                                        <VerificationBadge showText={true} className="bg-blue-50 px-3 py-1 rounded-full" />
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
                                    <span className="text-xl font-bold text-gray-900">{professional.reviewCount > 0 ? professional.rating.toFixed(1) : '-'}</span>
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

                                <div className="flex items-center text-gray-600">
                                    <Calendar size={16} className="mr-3 text-gray-400" />
                                    <span>En FreelancersBB desde {new Date(professional.joinedDate || '2025-01-01').getFullYear()}</span>
                                </div>
                            </div>

                            {/* Contact Buttons */}
                            <div className="space-y-3">
                                {professional.settings?.availabilityStatus !== 'unavailable' ? (
                                    <>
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
                                            onClick={handleStartChat}
                                            className="w-full border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center font-medium"
                                        >
                                            <MessageCircle size={20} className="mr-2" />
                                            Enviar mensaje
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full bg-gray-100 text-gray-500 px-4 py-4 rounded-lg text-center border border-gray-200">
                                        <p className="font-medium mb-1">Profesional no disponible</p>
                                        <p className="text-sm">En este momento no está aceptando nuevos trabajos.</p>
                                    </div>
                                )}

                                <button
                                    onClick={() => {
                                        if (currentUserId) {
                                            setShowReviewForm(true)
                                        } else {
                                            showInfo('Debes iniciar sesión para escribir una reseña')
                                            // Opcional: redirigir al login
                                            // window.location.href = '/login'
                                        }
                                    }}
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
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'overview'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        Información General
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('reviews')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'reviews'
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        Reseñas ({professional.reviewCount})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('portfolio')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'portfolio'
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

                                        {/* Estadísticas rápidas */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                                <div className="text-2xl font-bold text-blue-600">{professional.experience}</div>
                                                <div className="text-sm text-blue-700">Años de experiencia</div>
                                            </div>
                                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                                <div className="text-2xl font-bold text-green-600">{professional.reviewCount}</div>
                                                <div className="text-sm text-green-700">Trabajos reseñados</div>
                                            </div>
                                            <div className="text-center p-4 bg-yellow-50 rounded-lg">
                                                <div className="text-2xl font-bold text-yellow-600">{professional.reviewCount > 0 ? professional.rating.toFixed(1) : '-'}</div>
                                                <div className="text-sm text-yellow-700">Calificación promedio</div>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Servicios que ofrezco</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {professional.categories.split(', ').map((category, index) => {
                                                    const descriptions: Record<string, string> = {
                                                        "Electricidad": "Instalaciones, reparaciones y mantenimiento eléctrico. Seguridad garantizada.",
                                                        "Plomería": "Soluciones para fugas, instalaciones y destapes. Servicio rápido.",
                                                        "Albañilería": "Construcción, reformas y refacciones. Calidad en cada detalle.",
                                                        "Carpintería": "Muebles a medida, reparaciones y restauraciones en madera.",
                                                        "Pintura": "Pintura interior y exterior. Acabados prolijos y duraderos.",
                                                        "Gas": "Instalaciones, reparaciones y trámites. Gasista matriculado.",
                                                        "Jardinería": "Diseño de jardines, poda y mantenimiento de espacios verdes.",
                                                        "Limpieza": "Limpieza profunda de hogares y oficinas. Confianza y pulcritud.",
                                                        "Instalación de AA": "Instalación, mantenimiento y reparación de aires acondicionados.",
                                                        "Cuidador de Mascotas": "Cuidado, paseo y asistencia de mascotas con amor y responsabilidad.",
                                                        "Arreglo de Heladeras": "Reparación y mantenimiento de heladeras y freezers.",
                                                        "Cerrajería": "Apertura de puertas, cambio de cerraduras y copias de llaves.",
                                                        "Diseño y Remodelaciones": "Diseño de interiores y remodelaciones de espacios.",
                                                        "Fotografía": "Fotografía profesional para eventos, productos y más.",
                                                        "Herrería": "Trabajos en hierro, rejas, portones y estructuras metálicas.",
                                                        "Mudanzas": "Servicio de mudanzas y fletes. Cuidamos tus pertenencias."
                                                    }

                                                    const description = descriptions[category] || "Servicio profesional y garantizado a su medida."

                                                    return (
                                                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors bg-white shadow-sm">
                                                            <h4 className="font-medium text-gray-900 mb-2 text-lg">{category}</h4>
                                                            <p className="text-sm text-gray-600 mb-3">{description}</p>
                                                            <div className="mt-auto">
                                                                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                                                    Presupuesto a medida
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )
                                                })}

                                                {/* Servicio de urgencias - Solo mostrar si el profesional lo habilitó */}
                                                {professional.settings?.showEmergencyService && (
                                                    <div className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors">
                                                        <h4 className="font-medium text-gray-900 mb-2">Urgencias</h4>
                                                        <p className="text-sm text-gray-600">Disponible 24/7 para emergencias</p>
                                                        <div className="mt-2">
                                                            <span className="text-lg font-bold text-green-600">Recargo</span>
                                                            <span className="text-gray-500 text-sm"> +{professional.settings.emergencyRate || 50}%</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Disponibilidad - Solo mostrar si el profesional lo habilitó */}
                                        {professional.settings?.showAvailability && (
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Disponibilidad</h3>
                                                <div className="bg-gray-50 rounded-lg p-4">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <h4 className="font-medium text-gray-700 mb-2">Horarios de trabajo</h4>
                                                            <div className="space-y-1 text-sm">
                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-600">Lunes a Viernes:</span>
                                                                    <span className="text-gray-900">8:00 - 18:00</span>
                                                                </div>
                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-600">Sábados:</span>
                                                                    <span className="text-gray-900">8:00 - 13:00</span>
                                                                </div>
                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-600">Domingos:</span>
                                                                    <span className="text-red-600">Solo urgencias</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-medium text-gray-700 mb-2">Zona de cobertura</h4>
                                                            <div className="space-y-1 text-sm">
                                                                <div className="flex items-center">
                                                                    <MapPin size={14} className="text-green-500 mr-2" />
                                                                    <span className="text-gray-600 capitalize">{professional.location.replace('-', ' ')}</span>
                                                                </div>
                                                                <div className="flex items-center">
                                                                    <MapPin size={14} className="text-green-500 mr-2" />
                                                                    <span className="text-gray-600">{professional.settings.coverageArea || 'Radio de 15km'}</span>
                                                                </div>
                                                                <div className="flex items-center">
                                                                    <Clock size={14} className="text-blue-500 mr-2" />
                                                                    <span className="text-gray-600">Sin cargo por traslado</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Información adicional - Solo mostrar si el profesional lo habilitó */}
                                        {professional.settings?.showAdditionalInfo && (
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Información adicional</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                    {professional.settings.freeEstimate && (
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                            <CheckCircle className="text-green-500 mr-3" size={16} />
                                                            <span className="text-gray-700">Presupuesto sin cargo</span>
                                                        </div>
                                                    )}
                                                    {professional.settings.writtenGuarantee && (
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                            <CheckCircle className="text-green-500 mr-3" size={16} />
                                                            <span className="text-gray-700">Garantía por escrito</span>
                                                        </div>
                                                    )}
                                                    {professional.settings.materialsIncluded && (
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                            <CheckCircle className="text-green-500 mr-3" size={16} />
                                                            <span className="text-gray-700">Materiales incluidos</span>
                                                        </div>
                                                    )}
                                                    {professional.settings.paymentOnDelivery && (
                                                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                            <CheckCircle className="text-green-500 mr-3" size={16} />
                                                            <span className="text-gray-700">Pago contra entrega</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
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
                                            <span className="text-sm text-gray-500">Galería de proyectos</span>
                                        </div>

                                        {/* Galería de imágenes de trabajos */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {portfolio && portfolio.length > 0 ? (
                                                portfolio.map((item, index) => (
                                                    <div key={index} className="bg-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                                                        <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                                                            {item.image ? (
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <Camera className="text-gray-400" size={32} />
                                                            )}
                                                        </div>
                                                        <div className="p-3">
                                                            <h4 className="font-medium text-gray-900 text-sm">{item.title}</h4>
                                                            <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="col-span-full text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                                                    <Camera className="mx-auto text-gray-400 mb-3" size={40} />
                                                    <p className="text-gray-600 text-sm">
                                                        Aún no hay trabajos en el portfolio de {professional.name}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Skills Tab */}
                                {activeTab === 'skills' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Habilidades y especialidades</h3>

                                            {/* Habilidades principales */}
                                            <div className="mb-6">
                                                <h4 className="font-medium text-gray-700 mb-3">Especialidades principales</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                                        Plomería residencial
                                                    </span>
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                                        Reparaciones urgentes
                                                    </span>
                                                    <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                                                        Instalaciones nuevas
                                                    </span>
                                                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                                                        Mantenimiento preventivo
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Certificaciones */}
                                            <div className="mb-6">
                                                <h4 className="font-medium text-gray-700 mb-3">Certificaciones</h4>
                                                <div className="space-y-3">
                                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                        <CheckCircle className="text-green-500 mr-3" size={20} />
                                                        <div>
                                                            <p className="font-medium text-gray-900">Gasista Matriculado</p>
                                                            <p className="text-sm text-gray-600">Registro Provincial de Gasistas</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                        <CheckCircle className="text-green-500 mr-3" size={20} />
                                                        <div>
                                                            <p className="font-medium text-gray-900">Plomero Certificado</p>
                                                            <p className="text-sm text-gray-600">Cámara de Instaladores</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Herramientas y equipos */}
                                            <div>
                                                <h4 className="font-medium text-gray-700 mb-3">Herramientas y equipos</h4>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                                            <span className="text-blue-600 text-sm">🔧</span>
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-900">Herramientas profesionales</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                                            <span className="text-green-600 text-sm">🚐</span>
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-900">Vehículo propio</p>
                                                    </div>
                                                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                                            <span className="text-orange-600 text-sm">📋</span>
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-900">Presupuestos sin cargo</p>
                                                    </div>
                                                </div>
                                            </div>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre</label>
                                <input
                                    type="text"
                                    required
                                    readOnly
                                    value={reviewForm.clientName}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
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
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comentario *</label>
                                <textarea
                                    required
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    rows={4}
                                    placeholder="Comparte tu experiencia con este profesional..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Servicio realizado</label>
                                <input
                                    type="text"
                                    value={reviewForm.serviceDescription}
                                    onChange={(e) => setReviewForm(prev => ({ ...prev, serviceDescription: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Ej: Reparación de cañería"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowReviewForm(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingReview}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {submittingReview ? 'Enviando...' : 'Publicar Reseña'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Chat Window */}
            {showChat && chatId && currentUserId && (
                <ChatWindow
                    chatId={chatId}
                    currentUserId={currentUserId}
                    onClose={() => setShowChat(false)}
                />
            )}
        </div>
    )
}
