import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { NotificationProvider } from '@/components/NotificationProvider'
import { ChatFloatingButton } from '@/components/chat/ChatFloatingButton'
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FreelancersBB - Servicios Técnicos en Bahía Blanca',
  description: 'Plataforma de freelancers para servicios técnicos en Bahía Blanca: albañiles, plomeros, electricistas, gasistas y más.',
  keywords: 'freelancers, bahía blanca, albañiles, plomeros, electricistas, gasistas, servicios técnicos',
  openGraph: {
    title: 'FreelancersBB - Encuentra Profesionales en Bahía Blanca',
    description: 'La mejor plataforma para encontrar servicios técnicos de confianza en tu ciudad.',
    url: 'https://freelancersbb.com',
    siteName: 'FreelancersBB',
    locale: 'es_AR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FreelancersBB - Servicios Técnicos',
    description: 'Encuentra albañiles, plomeros y más en Bahía Blanca.',
  },
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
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
        <Analytics />
      </body>
    </html>
  )
}
