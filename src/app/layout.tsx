import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { NotificationProvider } from '@/components/NotificationProvider'
import { ChatFloatingButton } from '@/components/chat/ChatFloatingButton'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({ subsets: ['latin'] })

// Google Analytics & Tag Manager IDs
const GA_MEASUREMENT_ID = 'G-78JQFDYFKF'
const GTM_ID = 'GTM-K29XG7TP'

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
      <head>
        {/* Google Tag Manager - Head Script */}
        <Script id="gtm-head" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      </head>
      <body className={inter.className}>
        {/* Google Tag Manager - noscript fallback */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        {/* Google Analytics */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>

        <ThemeProvider>
          <NotificationProvider>
            {children}
            <ChatFloatingButton />
          </NotificationProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
