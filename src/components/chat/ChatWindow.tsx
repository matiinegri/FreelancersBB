'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, X, MessageCircle, Check, CheckCheck, Loader2 } from 'lucide-react'
import { formatDateForSeparator, formatTime } from '@/lib/dateUtils'

interface Message {
    id: string
    content: string
    senderId: string
    createdAt: string
    read?: boolean
    status?: 'sending' | 'sent' | 'error'
}

interface ChatWindowProps {
    chatId: string
    professionalId?: string
    currentUserId: string
    onClose: () => void
}

export function ChatWindow({ chatId, professionalId, currentUserId, onClose }: ChatWindowProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const fetchMessages = async () => {
        try {
            const response = await fetch(`/api/chat?chatId=${chatId}`, {
                headers: {
                    'x-user-id': currentUserId
                }
            })
            if (response.ok) {
                const data = await response.json()
                setMessages(data.messages)
            }
        } catch (error) {
            console.error('Error fetching messages:', error)
        }
    }

    useEffect(() => {
        fetchMessages()
        const interval = setInterval(fetchMessages, 5000) // Polling every 5s
        return () => clearInterval(interval)
    }, [chatId])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim()) return

        const tempId = Date.now().toString()
        const messageToSend: Message = {
            id: tempId,
            content: newMessage,
            senderId: currentUserId,
            createdAt: new Date().toISOString(),
            read: false,
            status: 'sending'
        }

        // Optimistic update
        setMessages(prev => [...prev, messageToSend])
        setNewMessage('')

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': currentUserId
                },
                body: JSON.stringify({
                    chatId,
                    content: messageToSend.content
                })
            })

            if (response.ok) {
                const savedMessage = await response.json()
                // Replace temp message with real one
                setMessages(prev => prev.map(msg =>
                    msg.id === tempId ? { ...savedMessage, status: 'sent' } : msg
                ))
            } else {
                // Mark as error
                setMessages(prev => prev.map(msg =>
                    msg.id === tempId ? { ...msg, status: 'error' } : msg
                ))
            }
        } catch (error) {
            console.error('Error sending message:', error)
            setMessages(prev => prev.map(msg =>
                msg.id === tempId ? { ...msg, status: 'error' } : msg
            ))
        }
    }

    // Group messages by date
    const groupedMessages = messages.reduce((groups, message) => {
        const date = new Date(message.createdAt).toDateString()
        if (!groups[date]) {
            groups[date] = []
        }
        groups[date].push(message)
        return groups
    }, {} as Record<string, Message[]>)

    return (
        <div className="fixed bottom-4 right-4 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 flex flex-col h-[500px] z-50 overflow-hidden font-sans">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white flex justify-between items-center shadow-md">
                <h3 className="font-semibold flex items-center text-sm tracking-wide">
                    <MessageCircle size={18} className="mr-2" />
                    Chat
                </h3>
                <button onClick={onClose} className="text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-full">
                    <X size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50">
                {Object.entries(groupedMessages).map(([date, msgs]) => (
                    <div key={date} className="space-y-4">
                        <div className="flex justify-center sticky top-0 z-10">
                            <span className="bg-gray-200/80 backdrop-blur-sm text-gray-600 text-xs px-3 py-1 rounded-full shadow-sm">
                                {formatDateForSeparator(date)}
                            </span>
                        </div>
                        {msgs.map((msg) => {
                            const isMe = msg.senderId === currentUserId
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] p-3 shadow-sm relative ${isMe
                                            ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm'
                                            : 'bg-white text-gray-800 rounded-2xl rounded-bl-sm border border-gray-100'
                                            }`}
                                    >
                                        <p className="text-sm leading-relaxed">{msg.content}</p>
                                        <div className={`flex items-center justify-end space-x-1 mt-1 ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                            <span className="text-[10px]">
                                                {formatTime(msg.createdAt)}
                                            </span>
                                            {isMe && (
                                                <span>
                                                    {msg.status === 'sending' ? (
                                                        <Loader2 size={12} className="animate-spin" />
                                                    ) : msg.status === 'error' ? (
                                                        <span className="text-red-300 font-bold">!</span>
                                                    ) : msg.read ? (
                                                        <CheckCheck size={14} className="text-blue-200" />
                                                    ) : (
                                                        <Check size={14} className="text-blue-200" />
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

            <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 bg-gray-50 border-0 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all"
                />
                <button
                    type="submit"
                    disabled={isLoading || !newMessage.trim()}
                    className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    )
}
