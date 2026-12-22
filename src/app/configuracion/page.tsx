'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Settings, Lock, Bell, Eye, Save, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { useNotification } from '@/components/NotificationProvider'

interface ConfigSettings {
  emailNotifications: boolean
  notificationEmail: string
  autoReply: boolean
  autoReplyMessage: string
  profileVisibility: 'public' | 'limited' | 'private'
  availabilityStatus: 'available' | 'busy' | 'unavailable'
}

interface SecuritySettings {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export default function ConfiguracionPage() {
  const [activeTab, setActiveTab] = useState('notifications')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [professionalId, setProfessionalId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  const [settings, setSettings] = useState<ConfigSettings>({
    emailNotifications: true,
    notificationEmail: '',
    autoReply: false,
    autoReplyMessage: '',
    profileVisibility: 'public',
    availabilityStatus: 'available'
  })

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const { showSuccess, showError } = useNotification()

  useEffect(() => {
    // Verificar autenticación
    const storedUserId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')

    if (!storedUserId || userRole !== 'PROFESSIONAL') {
      window.location.href = '/login'
      return
    }

    setUserId(storedUserId)
    loadProfessionalData(storedUserId)
  }, [])

  const loadProfessionalData = async (userId: string) => {
    try {
      setLoading(true)
      // Primero obtener el ID del profesional
      const response = await fetch(`/api/dashboard?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setProfessionalId(data.id)

        // Cargar configuraciones
        const settingsResponse = await fetch(`/api/professional/${data.id}/settings`)
        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json()
          setSettings({
            emailNotifications: settingsData.emailNotifications ?? true,
            notificationEmail: settingsData.notificationEmail || data.email || '', // Fallback al email del usuario
            autoReply: settingsData.autoReply ?? false,
            autoReplyMessage: settingsData.autoReplyMessage || '',
            profileVisibility: settingsData.profileVisibility || 'public',
            availabilityStatus: settingsData.availabilityStatus || 'available'
          })
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
      showError('Error al cargar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    if (!professionalId) return

    try {
      setLoading(true)
      const response = await fetch(`/api/professional/${professionalId}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      })

      if (response.ok) {
        showSuccess('Configuración guardada exitosamente')
      } else {
        throw new Error('Error al guardar')
      }
    } catch (error) {
      console.error('Error saving settings:', error)
      showError('Error al guardar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async () => {
    if (securitySettings.newPassword !== securitySettings.confirmPassword) {
      showError('Las contraseñas no coinciden')
      return
    }

    if (securitySettings.newPassword.length < 6) {
      showError('La contraseña debe tener al menos 6 caracteres')
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          currentPassword: securitySettings.currentPassword,
          newPassword: securitySettings.newPassword
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccess('Contraseña cambiada exitosamente')
        setSecuritySettings({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      } else {
        showError(data.error || 'Error al cambiar la contraseña')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      showError('Error al cambiar la contraseña')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'notifications', name: 'Notificaciones', icon: Bell },
    { id: 'privacy', name: 'Privacidad', icon: Eye },
    { id: 'security', name: 'Seguridad', icon: Lock }
  ]

  return (
    <div className="min-h-screen fbb-market">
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

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Configuración</h1>
          <p className="text-gray-600">Gestiona tus preferencias y seguridad</p>
        </div>

        <div className="fbb-panel border border-gray-200 overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Sidebar de tabs */}
            <div className="w-full md:w-1/4 border-r border-gray-200">
              <nav className="p-4 space-y-1 flex md:block overflow-x-auto">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-shrink-0 md:w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors ${activeTab === tab.id
                          ? 'bg-blue-50 text-blue-700 md:border-r-2 border-blue-500'
                          : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <Icon className="mr-3" size={20} />
                      {tab.name}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Contenido */}
            <div className="flex-1 p-6">
              {/* Tab: Notificaciones */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Preferencias de notificaciones</h2>

                  <div className="space-y-8">
                    {/* Email Notifications */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">Notificaciones por email</h3>
                          <p className="text-sm text-gray-600">Recibe avisos de nuevos mensajes</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      {settings.emailNotifications && (
                        <div className="ml-0 md:ml-6 mt-2 animate-in fade-in slide-in-from-top-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email para notificaciones</label>
                          <input
                            type="email"
                            value={settings.notificationEmail}
                            onChange={(e) => setSettings({ ...settings, notificationEmail: e.target.value })}
                            placeholder="tu@email.com"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      )}
                    </div>

                    <hr className="border-gray-100" />

                    {/* Auto Reply */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">Respuesta automática</h3>
                          <p className="text-sm text-gray-600">Envía un mensaje automático al primer contacto de un cliente</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.autoReply}
                            onChange={(e) => setSettings({ ...settings, autoReply: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      {settings.autoReply && (
                        <div className="ml-0 md:ml-6 mt-2 animate-in fade-in slide-in-from-top-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Mensaje de respuesta</label>
                          <textarea
                            value={settings.autoReplyMessage}
                            onChange={(e) => setSettings({ ...settings, autoReplyMessage: e.target.value })}
                            placeholder="Hola, gracias por contactarme. En breve te responderé..."
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                          <p className="text-xs text-gray-500 mt-1">Este mensaje se enviará solo una vez por cliente.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Privacidad */}
              {activeTab === 'privacy' && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Configuración de privacidad</h2>

                  <div className="space-y-6 fbb-fields">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Visibilidad del perfil</label>
                      <select
                        value={settings.profileVisibility}
                        onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="public">Público - Visible para todos</option>
                        <option value="limited">Limitado - Solo clientes registrados</option>
                        <option value="private">Privado - Solo por referencia</option>
                      </select>
                      <p className="text-sm text-gray-500 mt-1">Controla quién puede ver tu perfil profesional.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Estado de disponibilidad</label>
                      <select
                        value={settings.availabilityStatus}
                        onChange={(e) => setSettings({ ...settings, availabilityStatus: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="available">Disponible - Aceptando nuevos trabajos</option>
                        <option value="busy">Ocupado - Solo trabajos urgentes</option>
                        <option value="unavailable">No disponible - No aceptando trabajos</option>
                      </select>
                      <p className="text-sm text-gray-500 mt-1">
                        {settings.availabilityStatus === 'unavailable'
                          ? 'Los clientes no podrán contactarte mientras estés en este estado.'
                          : 'Define tu disponibilidad actual para nuevos proyectos.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Seguridad */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Seguridad de la cuenta</h2>

                  <div className="space-y-6 fbb-fields">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                      <p className="text-sm text-yellow-800">
                        Por seguridad, solo puedes cambiar tu contraseña una vez cada 7 días.
                        Se enviará un código de verificación a tu email registrado.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña actual</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={securitySettings.currentPassword}
                          onChange={(e) => setSecuritySettings({ ...securitySettings, currentPassword: e.target.value })}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nueva contraseña</label>
                      <input
                        type="password"
                        value={securitySettings.newPassword}
                        onChange={(e) => setSecuritySettings({ ...securitySettings, newPassword: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar nueva contraseña</label>
                      <input
                        type="password"
                        value={securitySettings.confirmPassword}
                        onChange={(e) => setSecuritySettings({ ...securitySettings, confirmPassword: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <button
                      onClick={handleChangePassword}
                      disabled={loading || !securitySettings.currentPassword || !securitySettings.newPassword}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Procesando...' : 'Cambiar contraseña'}
                    </button>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              {activeTab !== 'security' && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveSettings}
                      disabled={loading}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="mr-2" size={16} />
                      {loading ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
