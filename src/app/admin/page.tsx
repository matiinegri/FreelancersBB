'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Users, UserCheck, DollarSign, Activity, Check, X, AlertCircle } from 'lucide-react'
import { useNotification } from '@/components/NotificationProvider'

interface Stats {
    totalUsers: number
    totalProfessionals: number
    pendingProfessionals: number
    totalRevenue: number
}

interface Professional {
    id: string
    userId: string
    verified: boolean
    createdAt: string
    dniPassportUrl?: string
    user: {
        name: string
        email: string
        phone: string
    }
}

export default function AdminDashboard() {
    const router = useRouter()
    const { showSuccess, showError } = useNotification()
    const [stats, setStats] = useState<Stats | null>(null)
    const [pendingPros, setPendingPros] = useState<Professional[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkAdmin = async () => {
            const userId = localStorage.getItem('userId')
            if (!userId) {
                router.push('/login')
                return
            }

            // Fetch stats to verify access (API checks role)
            try {
                const response = await fetch('/api/admin/stats', {
                    headers: { 'x-user-id': userId }
                })

                if (response.status === 403 || response.status === 401) {
                    router.push('/')
                    return
                }

                if (response.ok) {
                    const data = await response.json()
                    setStats(data)
                    fetchPendingPros(userId)
                }
            } catch (error) {
                console.error('Error checking admin:', error)
                router.push('/')
            } finally {
                setLoading(false)
            }
        }

        checkAdmin()
    }, [router])

    const fetchPendingPros = async (userId: string) => {
        try {
            const response = await fetch('/api/admin/professionals?status=pending', {
                headers: { 'x-user-id': userId }
            })
            if (response.ok) {
                const data = await response.json()
                setPendingPros(data.professionals)
            }
        } catch (error) {
            console.error('Error fetching pros:', error)
        }
    }

    const handleVerification = async (professionalId: string, action: 'approve' | 'reject') => {
        const userId = localStorage.getItem('userId')
        if (!userId) return

        try {
            const response = await fetch('/api/admin/professionals', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId
                },
                body: JSON.stringify({ professionalId, action })
            })

            if (response.ok) {
                showSuccess(`Profesional ${action === 'approve' ? 'aprobado' : 'rechazado'} correctamente`)
                // Refresh list
                fetchPendingPros(userId)
                // Update stats
                const statsRes = await fetch('/api/admin/stats', { headers: { 'x-user-id': userId } })
                if (statsRes.ok) setStats(await statsRes.json())
            } else {
                showError('Error al actualizar el estado')
            }
        } catch (error) {
            console.error('Error updating pro:', error)
            showError('Error al actualizar el estado')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Panel de Administración</h1>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Usuarios</p>
                                <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Users className="text-blue-600" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Profesionales</p>
                                <p className="text-2xl font-bold text-gray-900">{stats?.totalProfessionals || 0}</p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-full">
                                <UserCheck className="text-green-600" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Pendientes de Verificación</p>
                                <p className="text-2xl font-bold text-gray-900">{stats?.pendingProfessionals || 0}</p>
                            </div>
                            <div className="p-3 bg-yellow-100 rounded-full">
                                <AlertCircle className="text-yellow-600" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Ingresos Totales</p>
                                <p className="text-2xl font-bold text-gray-900">${stats?.totalRevenue || 0}</p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-full">
                                <DollarSign className="text-purple-600" size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pending Verifications Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Solicitudes de Verificación Pendientes</h2>
                    </div>

                    {pendingPros.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No hay profesionales pendientes de verificación
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profesional</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contacto</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documento</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Registro</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {pendingPros.map((pro) => (
                                        <tr key={pro.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                                                        {pro.user.name.charAt(0)}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{pro.user.name}</div>
                                                        <div className="text-sm text-gray-500">ID: {pro.id.substring(0, 8)}...</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{pro.user.email}</div>
                                                <div className="text-sm text-gray-500">{pro.user.phone}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {pro.dniPassportUrl ? (
                                                    <a
                                                        href={pro.dniPassportUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:text-blue-900 underline text-sm"
                                                    >
                                                        Ver DNI
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">No adjunto</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(pro.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleVerification(pro.id, 'approve')}
                                                    className="text-green-600 hover:text-green-900 mr-4 inline-flex items-center"
                                                >
                                                    <Check size={16} className="mr-1" /> Aprobar
                                                </button>
                                                <button
                                                    onClick={() => handleVerification(pro.id, 'reject')}
                                                    className="text-red-600 hover:text-red-900 inline-flex items-center"
                                                >
                                                    <X size={16} className="mr-1" /> Rechazar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
