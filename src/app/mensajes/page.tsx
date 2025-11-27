'use client'

import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, MessageCircle, Send, Search, Filter, Clock, User, Phone, MoreVertical } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { formatDateForSeparator, formatTime } from '@/lib/dateUtils'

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
  const messagesEndRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [selectedConversation?.messages])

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

  // Group messages by date for the selected conversation
  const groupedMessages = selectedConversation?.messages.reduce((groups, message) => {
    const date = new Date(message.createdAt).toDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(message)
    return groups
  }, {} as Record<string, Message[]>) || {}

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden h-[calc(100vh-140px)] flex">

          {/* Sidebar / Conversation List */}
          <div className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex flex-col bg-white ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Mensajes</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                  <p className="text-gray-500 text-sm">Cargando...</p>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-400">
                  <MessageCircle size={48} className="mb-3 opacity-20" />
                  <p className="text-sm">No hay conversaciones</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {filteredConversations.map((conversation) => {
                    const otherUser = getOtherUser(conversation)
                    const lastMessage = conversation.messages[0]
                    const isSelected = selectedConversation?.id === conversation.id

                    return (
                      <div
                        key={conversation.id}
                        onClick={() => currentUserId && loadConversationDetails(conversation.id, currentUserId)}
                        className={`p-4 cursor-pointer transition-colors hover:bg-gray-50 ${isSelected ? 'bg-blue-50/50 border-l-4 border-blue-500' : 'border-l-4 border-transparent'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700 font-semibold text-sm flex-shrink-0">
                            {otherUser.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline mb-1">
                              <h3 className={`font-semibold truncate text-sm ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                                {otherUser.name}
                              </h3>
                              {lastMessage && (
                                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                  {formatTime(lastMessage.createdAt)}
                                </span>
                              )}
                            </div>
                            <p className={`text-sm truncate ${lastMessage && !lastMessage.read && lastMessage.senderId !== currentUserId
                              ? 'font-medium text-gray-900'
                              : 'text-gray-500'
                              }`}>
                              {lastMessage ? lastMessage.content : 'Sin mensajes'}
                            </p>
                          </div>
                          {lastMessage && !lastMessage.read && lastMessage.senderId !== currentUserId && (
                            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`flex-1 flex flex-col bg-gray-50/50 ${!selectedConversation ? 'hidden md:flex' : 'flex'}`}>
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between shadow-sm z-10">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedConversation(null)}
                      className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold shadow-sm">
                      {getOtherUser(selectedConversation).name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{getOtherUser(selectedConversation).name}</h3>
                      <span className="flex items-center text-xs text-green-600 font-medium">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></span>
                        En línea
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                      <Phone size={20} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                      <MoreVertical size={20} />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#f8fafc]">
                  {Object.entries(groupedMessages).map(([date, msgs]) => (
                    <div key={date} className="space-y-4">
                      <div className="flex justify-center sticky top-2 z-0">
                        <span className="bg-gray-200/80 backdrop-blur-sm text-gray-600 text-xs px-3 py-1 rounded-full shadow-sm font-medium">
                          {formatDateForSeparator(date)}
                        </span>
                      </div>
                      {msgs.map((message) => {
                        const isOwn = message.senderId === currentUserId
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[75%] lg:max-w-[60%] px-4 py-2.5 shadow-sm ${isOwn
                                ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm'
                                : 'bg-white text-gray-800 rounded-2xl rounded-bl-sm border border-gray-100'
                                }`}
                            >
                              <p className="text-sm leading-relaxed">{message.content}</p>
                              <div className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>
                                {formatTime(message.createdAt)}
                                {isOwn && (
                                  <span className="ml-0.5">
                                    {message.read ? (
                                      <span className="text-blue-200">✓✓</span>
                                    ) : (
                                      <span className="text-blue-200">✓</span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex items-center gap-3 max-w-4xl mx-auto">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Escribe un mensaje..."
                      className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-full focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all text-sm"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim()}
                      className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform active:scale-95"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                  <MessageCircle className="text-blue-200" size={48} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Tus Mensajes</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  Selecciona una conversación de la lista para ver el historial y enviar mensajes.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

  )
}

