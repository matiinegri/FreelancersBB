import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { NotificationProvider } from '@/components/NotificationProvider'
import { ChatFloatingButton } from '@/components/chat/ChatFloatingButton'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FreelancersBB - Servicios Técnicos en Bahía Blanca',
  description: 'Plataforma de freelancers para servicios técnicos en Bahía Blanca: albañiles, plomeros, electricistas, gasistas y más.',
  keywords: 'freelancers, bahía blanca, albañiles, plomeros, electricistas, gasistas, servicios técnicos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <NotificationProvider>
          {children}
          <ChatFloatingButton />
        </NotificationProvider>
      </body>
    </html>
  )
}
