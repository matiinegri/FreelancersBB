import { Search, Users, CheckCircle, Star, Phone } from 'lucide-react'
import Link from 'next/link'
import { CategoriesSection } from '@/components/CategoriesSection'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-blue-600">FreelancersBB</h1>
              <span className="ml-2 text-sm text-gray-600">Bahía Blanca</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-gray-700 hover:text-blue-600">Inicio</Link>
              <Link href="/profesionales" className="text-gray-700 hover:text-blue-600">Profesionales</Link>
              <Link href="/servicios" className="text-gray-700 hover:text-blue-600">Solicitar Servicio</Link>
              <Link href="/login" className="text-gray-700 hover:text-blue-600">Iniciar Sesión</Link>
              <Link href="/registro-profesional" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Registrarse
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Conectamos <span className="text-blue-600">profesionales</span> con <span className="text-blue-600">clientes</span> en Bahía Blanca
          </h2>
          <p className="text-xl text-gray-700 mb-8">
            La plataforma local para encontrar albañiles, plomeros, electricistas, gasistas y más servicios técnicos de confianza.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/profesionales" className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors">
              <Search className="inline-block mr-2" size={20} />
              Buscar Profesionales
            </Link>
            <Link href="/registro-profesional" className="bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors">
              <Users className="inline-block mr-2" size={20} />
              Ofrecer Mis Servicios
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <CategoriesSection />

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">¿Por qué elegir FreelancersBB?</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
              <h4 className="text-xl font-semibold mb-3">Profesionales Verificados</h4>
              <p className="text-gray-600">Todos nuestros profesionales pasan por un proceso de verificación para garantizar calidad y confianza.</p>
            </div>
            <div className="text-center">
              <Star className="mx-auto text-yellow-500 mb-4" size={48} />
              <h4 className="text-xl font-semibold mb-3">Sistema de Reseñas</h4>
              <p className="text-gray-600">Lee reseñas reales de otros clientes para tomar la mejor decisión.</p>
            </div>
            <div className="text-center">
              <Phone className="mx-auto text-blue-500 mb-4" size={48} />
              <h4 className="text-xl font-semibold mb-3">Contacto Directo</h4>
              <p className="text-gray-600">Comunicación directa vía WhatsApp o llamada telefónica sin intermediarios.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h3 className="text-3xl font-bold text-white mb-6">¿Eres un profesional de servicios técnicos?</h3>
          <p className="text-xl text-blue-100 mb-8">
            Únete a nuestra plataforma y aumenta tu visibilidad en Bahía Blanca. 
            Conecta con clientes que necesitan tus servicios.
          </p>
          <Link href="/registro-profesional" className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors">
            Registrarme como Profesional
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-lg font-semibold mb-4">FreelancersBB</h4>
              <p className="text-gray-400">La plataforma líder de servicios técnicos en Bahía Blanca.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Para Clientes</h4>
              <ul className="text-gray-400 space-y-2">
                <li><Link href="/profesionales">Buscar Profesionales</Link></li>
                <li><Link href="/servicios">Solicitar Servicio</Link></li>
                <li><Link href="/como-funciona">Cómo Funciona</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Para Profesionales</h4>
              <ul className="text-gray-400 space-y-2">
                <li><Link href="/registro-profesional">Registrarse</Link></li>
                <li><Link href="/planes">Planes Premium</Link></li>
                <li><Link href="/ayuda">Centro de Ayuda</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Contacto</h4>
              <p className="text-gray-400">Bahía Blanca, Buenos Aires</p>
              <p className="text-gray-400">info@freelancersbb.com</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 FreelancersBB. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
