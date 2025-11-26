'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, MessageCircle, Send, Search, Filter, Clock, User, Phone } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'

interface Message {
  id: string
  content: string
  createdAt: string
  senderId: string
  read: boolean
}

interface ChatUser {
  id: string
  name: string
  avatar: string | null
}

interface Conversation {
  id: string
  clientId: string
  professionalId: string
  client: ChatUser
  professional: {
    user: ChatUser
  }
  messages: Message[]
  updatedAt: string
}

export default function MensajesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null)

  useEffect(() => {
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')

    if (!userId) {
      window.location.href = '/login'
      return
    }

    setCurrentUserId(userId)
    setCurrentUserRole(userRole)
    loadConversations(userId)

    // Poll for new messages every 10 seconds
    const interval = setInterval(() => {
      loadConversations(userId)
      if (selectedConversation) {
        loadConversationDetails(selectedConversation.id, userId)
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [selectedConversation?.id])

  const loadConversations = async (userId: string) => {
    try {
      const response = await fetch('/api/chat', {
        headers: {
          'x-user-id': userId
        }
      })
      if (response.ok) {
        const data = await response.json()
        setConversations(data)
      }
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadConversationDetails = async (chatId: string, userId: string) => {
    try {
      const response = await fetch(`/api/chat?chatId=${chatId}`, {
        headers: {
          'x-user-id': userId
        }
      })
      if (response.ok) {
        const data = await response.json()
        setSelectedConversation(data)

        // Update the conversation in the list as well to show latest message
        setConversations(prev => prev.map(c => c.id === chatId ? data : c))
      }
    } catch (error) {
      console.error('Error loading conversation details:', error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !currentUserId) return

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId
        },
        body: JSON.stringify({
          chatId: selectedConversation.id,
          content: newMessage
        })
      })

      if (response.ok) {
        setNewMessage('')
        loadConversationDetails(selectedConversation.id, currentUserId)
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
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

  const getOtherUser = (conversation: Conversation) => {
    if (currentUserRole === 'PROFESSIONAL') {
      return conversation.client
    }
    return conversation.professional.user
  }

  const filteredConversations = conversations.filter(conv => {
    const otherUser = getOtherUser(conv)
    return otherUser.name.toLowerCase().includes(searchTerm.toLowerCase())
  })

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
          <p className="text-gray-600">Gestiona tus conversaciones</p>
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
                  filteredConversations.map((conversation) => {
                    const otherUser = getOtherUser(conversation)
                    const lastMessage = conversation.messages[0]

                    return (
                      <div
                        key={conversation.id}
                        onClick={() => currentUserId && loadConversationDetails(conversation.id, currentUserId)}
                        className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${selectedConversation?.id === conversation.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                          }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center">
                              <h3 className="font-medium text-gray-900 truncate">{otherUser.name}</h3>
                              {lastMessage && !lastMessage.read && lastMessage.senderId !== currentUserId && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 truncate mt-1">
                              {lastMessage ? lastMessage.content : 'Sin mensajes'}
                            </p>
                          </div>
                          {lastMessage && (
                            <span className="text-xs text-gray-500 ml-2">
                              {formatTime(lastMessage.createdAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })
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
                          <h3 className="font-medium text-gray-900">{getOtherUser(selectedConversation).name}</h3>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mensajes */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {selectedConversation.messages.map((message) => {
                      const isOwn = message.senderId === currentUserId
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isOwn
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                              }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'
                              }`}>
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      )
                    })}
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
