'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Users, UserCheck, DollarSign, Activity, Check, X, AlertCircle, FileText } from 'lucide-react'
import { useNotification } from '@/components/NotificationProvider'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

interface Stats {
    totalUsers: number
    totalProfessionals: number
    pendingProfessionals: number
    totalRevenue: number
    monthlyRevenue: { name: string; value: number }[]
    userGrowth: { name: string; users: number; pros: number }[]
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

interface User {
    id: string
    name: string | null
    email: string
    role: string
    active: boolean
    createdAt: string
    phone: string | null
}

interface Notification {
    id: string
    title: string
    message: string
    type: string
    createdAt: string
    user?: {
        name: string | null
        email: string
    }
}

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
    client: {
        id: string
        name: string | null
        email: string
        phone: string | null
    }
}

export default function AdminDashboard() {
    const router = useRouter()
    const { showSuccess, showError } = useNotification()
    const [stats, setStats] = useState<Stats | null>(null)
    const [pendingPros, setPendingPros] = useState<Professional[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([])
    const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'notifications' | 'requests'>('dashboard')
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
                    fetchPendingPros(userId)
                    fetchUsers(userId)
                    fetchNotifications(userId)
                    fetchServiceRequests(userId)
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

    const fetchUsers = async (userId: string) => {
        try {
            const response = await fetch('/api/admin/users', {
                headers: { 'x-user-id': userId }
            })
            if (response.ok) {
                const data = await response.json()
                setUsers(data.users)
            }
        } catch (error) {
            console.error('Error fetching users:', error)
        }
    }

    const fetchNotifications = async (userId: string) => {
        try {
            const response = await fetch('/api/admin/notifications', {
                headers: { 'x-user-id': userId }
            })
            if (response.ok) {
                const data = await response.json()
                setNotifications(data.notifications)
            }
        } catch (error) {
            console.error('Error fetching notifications:', error)
        }
    }

    const fetchServiceRequests = async (userId: string) => {
        try {
            const response = await fetch('/api/admin/service-requests', {
                headers: { 'x-user-id': userId }
            })
            if (response.ok) {
                const data = await response.json()
                setServiceRequests(data.serviceRequests)
            }
        } catch (error) {
            console.error('Error fetching service requests:', error)
        }
    }

    const handleUserAction = async (targetUserId: string, action: 'ban' | 'unban') => {
        const userId = localStorage.getItem('userId')
        if (!userId) return

        try {
            const response = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId
                },
                body: JSON.stringify({ targetUserId, action })
            })

            if (response.ok) {
                showSuccess(`Usuario ${action === 'ban' ? 'suspendido' : 'activado'} correctamente`)
                fetchUsers(userId)
            } else {
                showError('Error al actualizar usuario')
            }
        } catch (error) {
            console.error('Error updating user:', error)
            showError('Error al actualizar usuario')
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
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`px-4 py-2 rounded-md ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-4 py-2 rounded-md ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}
                        >
                            Usuarios
                        </button>
                        <button
                            onClick={() => setActiveTab('notifications')}
                            className={`px-4 py-2 rounded-md ${activeTab === 'notifications' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}
                        >
                            Notificaciones
                        </button>
                        <button
                            onClick={() => setActiveTab('requests')}
                            className={`px-4 py-2 rounded-md ${activeTab === 'requests' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}
                        >
                            <span className="flex items-center">
                                <FileText size={16} className="mr-1" />
                                Solicitudes
                            </span>
                        </button>
                    </div>
                </div>

                {activeTab === 'dashboard' ? (
                    <>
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

                        {/* Charts Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                            {/* Revenue Chart */}
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Ingresos Mensuales</h3>
                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={stats?.monthlyRevenue || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip formatter={(value) => `$${value}`} />
                                            <Legend />
                                            <Bar dataKey="value" name="Ingresos" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* User Growth Chart */}
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Crecimiento de Usuarios</h3>
                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={stats?.userGrowth || []}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="users" name="Clientes" stroke="#3b82f6" strokeWidth={2} />
                                            <Line type="monotone" dataKey="pros" name="Profesionales" stroke="#10b981" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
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
                    </>
                ) : activeTab === 'users' ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900">Gestión de Usuarios</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Registro</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <tr key={user.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                                                        {user.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{user.name || 'Sin nombre'}</div>
                                                        <div className="text-sm text-gray-500">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : user.role === 'PROFESSIONAL' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {user.active ? 'Activo' : 'Suspendido'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(user.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {user.role !== 'ADMIN' && (
                                                    <button
                                                        onClick={() => handleUserAction(user.id, user.active ? 'ban' : 'unban')}
                                                        className={`${user.active ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                                                    >
                                                        {user.active ? 'Suspender' : 'Activar'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : activeTab === 'requests' ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900">Solicitudes de Servicio</h2>
                            <p className="text-sm text-gray-500 mt-1">Total: {serviceRequests.length} solicitudes</p>
                        </div>
                        {serviceRequests.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                No hay solicitudes de servicio registradas
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoría</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {serviceRequests.map((req) => (
                                            <tr key={req.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <span className="text-xl mr-2">{req.category?.icon || '📋'}</span>
                                                        <span className="text-sm text-gray-900">{req.category?.name || 'Sin categoría'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{req.title}</div>
                                                    <div className="text-xs text-gray-500 truncate max-w-xs">{req.description}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{req.client?.name || 'Sin nombre'}</div>
                                                    <div className="text-xs text-gray-500">{req.client?.email}</div>
                                                    {req.client?.phone && (
                                                        <div className="text-xs text-gray-500">{req.client.phone}</div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {req.location}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${req.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                                                            req.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                                req.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {req.status === 'OPEN' ? 'Abierta' :
                                                            req.status === 'CANCELLED' ? 'Cancelada' :
                                                                req.status === 'COMPLETED' ? 'Completada' : req.status}
                                                    </span>
                                                    {req.urgency === 'URGENT' && (
                                                        <span className="ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                            URGENTE
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(req.createdAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900">Historial de Notificaciones</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mensaje</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {notifications.map((notif) => (
                                        <tr key={notif.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${notif.type === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                                                    notif.type === 'WARNING' ? 'bg-yellow-100 text-yellow-800' :
                                                        notif.type === 'ERROR' ? 'bg-red-100 text-red-800' :
                                                            'bg-blue-100 text-blue-800'
                                                    }`}>
                                                    {notif.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {notif.title}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {notif.message}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {notif.user?.email || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(notif.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
