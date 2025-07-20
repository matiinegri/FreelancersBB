'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, BarChart3, TrendingUp, Users, Eye, Phone, MessageCircle, DollarSign, Calendar } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'

interface Stats {
  totalViews: number
  totalContacts: number
  totalMessages: number
  thisMonthViews: number
  thisMonthContacts: number
  thisMonthMessages: number
  viewsGrowth: number
  contactsGrowth: number
  messagesGrowth: number
}

export default function EstadisticasPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('thisMonth')

  useEffect(() => {
    // Verificar autenticación
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    
    if (!userId || userRole !== 'PROFESSIONAL') {
      window.location.href = '/login'
      return
    }

    loadStats(userId)
  }, [timeRange])

  const loadStats = async (userId: string) => {
    try {
      setLoading(true)
      // Simulamos datos por ahora - luego conectaremos con API real
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setStats({
        totalViews: 127,
        totalContacts: 23,
        totalMessages: 12,
        thisMonthViews: 45,
        thisMonthContacts: 8,
        thisMonthMessages: 5,
        viewsGrowth: 12.5,
        contactsGrowth: 8.3,
        messagesGrowth: 15.2
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon: Icon, growth, color }: {
    title: string
    value: number
    icon: React.ElementType
    growth?: number
    color: string
  }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {growth !== undefined && (
            <div className="flex items-center mt-2">
              <TrendingUp className={`mr-1 ${growth > 0 ? 'text-green-500' : 'text-red-500'}`} size={16} />
              <span className={`text-sm font-medium ${growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {growth > 0 ? '+' : ''}{growth}% este mes
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al Dashboard
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Estadísticas</h1>
              <p className="text-gray-600">Seguimiento del rendimiento de tu perfil</p>
            </div>
            
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="thisMonth">Este mes</option>
              <option value="lastMonth">Mes pasado</option>
              <option value="last3Months">Últimos 3 meses</option>
              <option value="lastYear">Último año</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando estadísticas...</p>
          </div>
        ) : stats ? (
          <>
            {/* Estadísticas principales */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <StatCard
                title="Visualizaciones de perfil"
                value={stats.totalViews}
                icon={Eye}
                growth={stats.viewsGrowth}
                color="bg-blue-500"
              />
              <StatCard
                title="Contactos recibidos"
                value={stats.totalContacts}
                icon={Phone}
                growth={stats.contactsGrowth}
                color="bg-green-500"
              />
              <StatCard
                title="Mensajes enviados"
                value={stats.totalMessages}
                icon={MessageCircle}
                growth={stats.messagesGrowth}
                color="bg-purple-500"
              />
            </div>

            {/* Gráfico simulado */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Actividad en los últimos 30 días</h3>
              <div className="h-64 flex items-end justify-between space-x-2">
                {/* Simulación de barras de gráfico */}
                {Array.from({ length: 30 }, (_, i) => {
                  const height = Math.random() * 100 + 20
                  return (
                    <div
                      key={i}
                      className="bg-blue-500 rounded-t-sm flex-1 opacity-75 hover:opacity-100 transition-opacity"
                      style={{ height: `${height}%` }}
                      title={`Día ${i + 1}: ${Math.floor(height / 10)} visualizaciones`}
                    />
                  )
                })}
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>Hace 30 días</span>
                <span>Hoy</span>
              </div>
            </div>

            {/* Métricas detalladas */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Rendimiento este mes */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Rendimiento este mes</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Eye className="text-blue-500 mr-3" size={20} />
                      <span className="text-gray-700">Visualizaciones</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.thisMonthViews}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Phone className="text-green-500 mr-3" size={20} />
                      <span className="text-gray-700">Contactos</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.thisMonthContacts}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <MessageCircle className="text-purple-500 mr-3" size={20} />
                      <span className="text-gray-700">Mensajes</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.thisMonthMessages}</span>
                  </div>
                </div>
              </div>

              {/* Consejos para mejorar */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Consejos para mejorar</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3"></div>
                    <p className="text-sm text-gray-700">Actualiza tu perfil con nuevas fotos de trabajos recientes</p>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                    <p className="text-sm text-gray-700">Responde rápidamente a los mensajes para mejorar tu rating</p>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                    <p className="text-sm text-gray-700">Solicita reseñas a tus clientes satisfechos</p>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3"></div>
                    <p className="text-sm text-gray-700">Mantén tu disponibilidad y ubicación actualizadas</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay estadísticas disponibles</h3>
            <p className="text-gray-600">Las estadísticas aparecerán una vez que tengas actividad en tu perfil.</p>
          </div>
        )}
      </div>
    </div>
  )
}
