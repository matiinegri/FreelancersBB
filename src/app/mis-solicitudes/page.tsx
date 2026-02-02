'use client'

import { useState, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useNotification } from '@/components/NotificationProvider'
import { Trash2, MapPin, Clock, Calendar, AlertCircle, Star, X, CheckCircle } from 'lucide-react'
import Link from 'next/link'

interface ServiceRequest {
    id: string
    title: string
    description: string
    location: string
    status: string
    urgency: string
    createdAt: string
    category: {
        name: string
        icon: string
    }
}

type ModalStep = 'confirm' | 'feedback' | 'reminder' | null

export default function MisSolicitudesPage() {
    const [requests, setRequests] = useState<ServiceRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [userId, setUserId] = useState<string | null>(null)
    const { showSuccess, showError } = useNotification()

    // Modal state
    const [modalStep, setModalStep] = useState<ModalStep>(null)
    const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null)
    const [cancellingId, setCancellingId] = useState<string | null>(null)

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId')
        const userRole = localStorage.getItem('userRole')

        if (!storedUserId) {
            window.location.href = '/login'
            return
        }

        // Solo clientes pueden ver esta página
        if (userRole !== 'CLIENT') {
            window.location.href = '/dashboard'
            return
        }

        setUserId(storedUserId)
        loadMyRequests(storedUserId)
    }, [])

    const loadMyRequests = async (clientId: string) => {
        try {
            setLoading(true)
            // Obtener todas las solicitudes del cliente
            const response = await fetch(`/api/services/my-requests?userId=${clientId}`)
            if (response.ok) {
                const data = await response.json()
                setRequests(data)
            } else {
                console.error('Error loading requests')
                setRequests([])
            }
        } catch (error) {
            console.error('Error loading requests:', error)
            setRequests([])
        } finally {
            setLoading(false)
        }
    }

    const handleCancelClick = (request: ServiceRequest) => {
        setSelectedRequest(request)
        setModalStep('confirm')
    }

    const handleConfirmCancel = async (resolvedViaPage: boolean) => {
        if (!selectedRequest || !userId) return

        setCancellingId(selectedRequest.id)

        try {
            const response = await fetch(`/api/services/${selectedRequest.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId,
                    resolvedViaPage
                })
            })

            if (response.ok) {
                showSuccess('Solicitud cancelada exitosamente')

                // Remover de la lista
                setRequests(prev => prev.filter(r => r.id !== selectedRequest.id))

                // Si resolvió via la página, mostrar recordatorio de calificar
                if (resolvedViaPage) {
                    setModalStep('reminder')
                } else {
                    closeModal()
                }
            } else {
                const error = await response.json()
                showError(error.error || 'Error al cancelar la solicitud')
                closeModal()
            }
        } catch (error) {
            console.error('Error cancelling request:', error)
            showError('Error al cancelar la solicitud')
            closeModal()
        } finally {
            setCancellingId(null)
        }
    }

    const closeModal = () => {
        setModalStep(null)
        setSelectedRequest(null)
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'OPEN':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Abierta</span>
            case 'CANCELLED':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">Cancelada</span>
            case 'COMPLETED':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">Completada</span>
            default:
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">{status}</span>
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="flex items-center justify-center py-20">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Cargando tus solicitudes...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h1>
                    <p className="text-gray-600 mt-2">
                        Aquí puedes ver y gestionar tus solicitudes de servicio
                    </p>
                </div>

                {requests.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                        <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes solicitudes</h3>
                        <p className="text-gray-500 mb-6">
                            Cuando solicites un servicio, aparecerá aquí para que puedas gestionarlo
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Solicitar un servicio
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.map((request) => (
                            <div
                                key={request.id}
                                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-2xl">{request.category?.icon || '📋'}</span>
                                            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                {request.category?.name || 'General'}
                                            </span>
                                            {getStatusBadge(request.status)}
                                            {request.urgency === 'URGENT' && (
                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                                    URGENTE
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            {request.title}
                                        </h3>

                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                            {request.description}
                                        </p>

                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <MapPin size={14} className="mr-1" />
                                                {request.location}
                                            </div>
                                            <div className="flex items-center">
                                                <Calendar size={14} className="mr-1" />
                                                {new Date(request.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    {request.status === 'OPEN' && (
                                        <button
                                            onClick={() => handleCancelClick(request)}
                                            disabled={cancellingId === request.id}
                                            className="ml-4 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center disabled:opacity-50"
                                        >
                                            {cancellingId === request.id ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                            ) : (
                                                <>
                                                    <Trash2 size={16} className="mr-2" />
                                                    Cancelar
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal de confirmación */}
            {modalStep === 'confirm' && selectedRequest && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-gray-900">¿Cancelar solicitud?</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <p className="text-gray-600 mb-6">
                            ¿Estás seguro de que deseas cancelar la solicitud <strong>&ldquo;{selectedRequest.title}&rdquo;</strong>?
                            Los profesionales ya no podrán contactarte por este servicio.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={closeModal}
                                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                No, mantener
                            </button>
                            <button
                                onClick={() => setModalStep('feedback')}
                                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Sí, cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de feedback */}
            {modalStep === 'feedback' && selectedRequest && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Una pregunta rápida</h3>
                            <button onClick={() => handleConfirmCancel(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="text-center py-4">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="text-blue-600" size={32} />
                            </div>
                            <p className="text-lg text-gray-800 mb-6">
                                ¿Pudiste resolver tu problema mediante la página?
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => handleConfirmCancel(false)}
                                disabled={cancellingId !== null}
                                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                No
                            </button>
                            <button
                                onClick={() => handleConfirmCancel(true)}
                                disabled={cancellingId !== null}
                                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                                {cancellingId ? (
                                    <span className="flex items-center justify-center">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Procesando...
                                    </span>
                                ) : (
                                    'Sí'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de recordatorio de calificación */}
            {modalStep === 'reminder' && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="text-center py-4">
                            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Star className="text-yellow-500" size={40} />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                                ¡Nos alegra que hayas resuelto tu problema!
                            </h3>

                            <p className="text-gray-600 mb-6">
                                Por favor, recuerda <strong>calificar al profesional</strong> con el cual te contactaste.
                                Tu opinión es muy importante para que otros usuarios puedan encontrar los mejores profesionales.
                            </p>

                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                                <p className="text-blue-800 text-sm">
                                    💡 Puedes calificar al profesional visitando su perfil y dejando una reseña
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Entendido
                                </button>
                                <Link
                                    href="/profesionales"
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
                                >
                                    Ver profesionales
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
