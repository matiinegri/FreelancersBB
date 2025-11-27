'use client'

import { MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export function ChatFloatingButton() {
    const pathname = usePathname()
    const [isVisible, setIsVisible] = useState(false)
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        // Hide button on login, register, and messages page itself
        if (pathname === '/login' || pathname === '/register' || pathname.startsWith('/mensajes')) {
            setIsVisible(false)
        } else {
            setIsVisible(true)
        }
    }, [pathname])

    // Optional: Poll for unread messages
    useEffect(() => {
        const checkUnread = async () => {
            const userId = localStorage.getItem('userId')
            if (!userId) return

            try {
                // This endpoint would need to be implemented to return unread count
                // For now we just simulate or leave it at 0
                // const res = await fetch('/api/chat/unread')
                // const data = await res.json()
                // setUnreadCount(data.count)
            } catch (error) {
                console.error('Error checking unread messages:', error)
            }
        }

        // checkUnread()
        // const interval = setInterval(checkUnread, 30000)
        // return () => clearInterval(interval)
    }, [])

    if (!isVisible) return null

    return (
        <Link
            href="/mensajes"
            className="fixed bottom-6 right-6 z-40 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all hover:scale-110 hover:shadow-xl group flex items-center justify-center"
            aria-label="Mensajes"
        >
            <MessageCircle size={28} className="group-hover:animate-pulse" />

            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}

            {/* Tooltip on hover */}
            <span className="absolute right-full mr-3 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                Mensajes
            </span>
        </Link>
    )
}
