'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, MessageCircle, Send, Search, Filter, Clock, User, Phone } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'

interface Message {
  id: string
  clientName: string
  clientPhone: string
  lastMessage: string
  timestamp: string
  isRead: boolean
  serviceTitle: string
}

interface Conversation {
  id: string
  clientName: string
  clientPhone: string
  serviceTitle: string
  messages: {
    id: string
    text: string
    timestamp: string
    isFromClient: boolean
  }[]
}

export default function MensajesPage() {
  const [conversations, setConversations] = useState<Message[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    // Verificar autenticación
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    
    if (!userId || userRole !== 'PROFESSIONAL') {
      window.location.href = '/login'
      return
    }

    loadConversations()
  }, [])

  const loadConversations = async () => {
    try {
      setLoading(true)
      // Simulamos datos por ahora - luego conectaremos con API real
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setConversations([
        {
          id: '1',
          clientName: 'María González',
          clientPhone: '2915123456',
          lastMessage: 'Perfecto, ¿cuándo podrías venir a ver el trabajo?',
          timestamp: '2025-01-20T10:30:00Z',
          isRead: false,
          serviceTitle: 'Reparación de cañería'
        },
        {
          id: '2',
          clientName: 'Carlos Rodriguez',
          clientPhone: '2915654321',
          lastMessage: 'Muchas gracias por la cotización',
          timestamp: '2025-01-19T15:45:00Z',
          isRead: true,
          serviceTitle: 'Instalación eléctrica'
        },
        {
          id: '3',
          clientName: 'Ana Martínez',
          clientPhone: '2915987654',
          lastMessage: '¿Tienes disponibilidad para esta semana?',
          timestamp: '2025-01-19T09:20:00Z',
          isRead: true,
          serviceTitle: 'Construcción de parrilla'
        }
      ])
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadConversationDetails = async (conversationId: string) => {
    try {
      // Simulamos carga de conversación completa
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const conversation = conversations.find(c => c.id === conversationId)
      if (conversation) {
        setSelectedConversation({
          id: conversationId,
          clientName: conversation.clientName,
          clientPhone: conversation.clientPhone,
          serviceTitle: conversation.serviceTitle,
          messages: [
            {
              id: '1',
              text: `Hola! Vi tu perfil en FreelancersBB y me interesa contactarte para ${conversation.serviceTitle}`,
              timestamp: '2025-01-19T08:00:00Z',
              isFromClient: true
            },
            {
              id: '2',
              text: 'Hola! Perfecto, me especializo en ese tipo de trabajos. ¿Me podrías contar más detalles?',
              timestamp: '2025-01-19T08:15:00Z',
              isFromClient: false
            },
            {
              id: '3',
              text: conversation.lastMessage,
              timestamp: conversation.timestamp,
              isFromClient: true
            }
          ]
        })
      }
    } catch (error) {
      console.error('Error loading conversation details:', error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    const message = {
      id: Date.now().toString(),
      text: newMessage,
      timestamp: new Date().toISOString(),
      isFromClient: false
    }

    setSelectedConversation({
      ...selectedConversation,
      messages: [...selectedConversation.messages, message]
    })

    setNewMessage('')
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
    } else {
      return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })
    }
  }

  const openWhatsApp = (phone: string, name: string) => {
    const message = `Hola ${name}! Te contacto desde FreelancersBB respecto a tu solicitud.`
    const whatsappUrl = `https://wa.me/549${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  const filteredConversations = conversations.filter(conv =>
    conv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.serviceTitle.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al Dashboard
          </Link>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mensajes</h1>
          <p className="text-gray-600">Gestiona tus conversaciones con clientes</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden" style={{ height: '600px' }}>
          <div className="flex h-full">
            {/* Lista de conversaciones */}
            <div className="w-1/3 border-r border-gray-200 flex flex-col">
              {/* Header de conversaciones */}
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar conversaciones..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Lista */}
              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  <div className="p-4 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">Cargando conversaciones...</p>
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="p-4 text-center">
                    <MessageCircle className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-gray-600 text-sm">No hay conversaciones</p>
                  </div>
                ) : (
                  filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      onClick={() => loadConversationDetails(conversation.id)}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                        selectedConversation?.id === conversation.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center">
                            <h3 className="font-medium text-gray-900 truncate">{conversation.clientName}</h3>
                            {!conversation.isRead && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                            )}
                          </div>
                          <p className="text-sm text-blue-600 truncate">{conversation.serviceTitle}</p>
                          <p className="text-sm text-gray-600 truncate mt-1">{conversation.lastMessage}</p>
                        </div>
                        <span className="text-xs text-gray-500 ml-2">
                          {formatTime(conversation.timestamp)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Área de conversación */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Header de conversación */}
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <User className="text-blue-600" size={20} />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{selectedConversation.clientName}</h3>
                          <p className="text-sm text-blue-600">{selectedConversation.serviceTitle}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => openWhatsApp(selectedConversation.clientPhone, selectedConversation.clientName)}
                        className="flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        <Phone className="mr-1" size={16} />
                        WhatsApp
                      </button>
                    </div>
                  </div>

                  {/* Mensajes */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {selectedConversation.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isFromClient ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.isFromClient
                              ? 'bg-gray-100 text-gray-900'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                          <p className={`text-xs mt-1 ${
                            message.isFromClient ? 'text-gray-500' : 'text-blue-100'
                          }`}>
                            {formatTime(message.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input de nuevo mensaje */}
                  <div className="p-4 border-t border-gray-200">
                    <div className="flex space-x-3">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Escribe un mensaje..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send size={20} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="mx-auto text-gray-400 mb-4" size={48} />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Selecciona una conversación</h3>
                    <p className="text-gray-600">Elige una conversación de la lista para comenzar a chatear</p>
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
