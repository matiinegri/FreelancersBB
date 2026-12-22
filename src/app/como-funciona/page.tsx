'use client'

import { Header } from '@/components/Header'
import Link from 'next/link'
import { ArrowLeft, Phone, Mail, MapPin, Clock, User } from 'lucide-react'

export default function ComoFuncionaPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link 
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-8"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al inicio
          </Link>

          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-600 px-8 py-6">
              <h1 className="text-3xl font-bold text-white">
                ¿Cómo funciona FreelancersBB?
              </h1>
              <p className="text-blue-100 mt-2">
                Tu plataforma local de confianza para servicios profesionales en Bahía Blanca
              </p>
            </div>

            <div className="px-8 py-8">
              {/* Para Clientes */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <User className="mr-3 text-green-600" size={24} />
                  Para Clientes
                </h2>
                
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-green-600">1</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Solicita un servicio</h3>
                    <p className="text-gray-600 text-sm">
                      Describe tu proyecto con detalles: qué necesitas, dónde y cuándo
                    </p>
                  </div>
                  
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-green-600">2</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Recibe contactos</h3>
                    <p className="text-gray-600 text-sm">
                      Los profesionales interesados te contactarán por WhatsApp o teléfono
                    </p>
                  </div>
                  
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-green-600">3</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Elige y contrata</h3>
                    <p className="text-gray-600 text-sm">
                      Compara presupuestos, revisa perfiles y elige al mejor profesional
                    </p>
                  </div>
                </div>

                <div className="bg-green-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-3">Ventajas para ti como cliente:</h4>
                  <ul className="space-y-2 text-green-700">
                    <li>✓ Perfiles de profesionales de Bahía Blanca</li>
                    <li>✓ Comparar múltiples presupuestos sin compromiso</li>
                    <li>✓ Ver reseñas y trabajos anteriores</li>
                    <li>✓ Comunicación directa sin intermediarios</li>
                    <li>✓ Servicio completamente gratuito</li>
                  </ul>
                </div>
              </section>

              {/* Para Profesionales */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Phone className="mr-3 text-blue-600" size={24} />
                  Para Profesionales
                </h2>
                
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-blue-600">1</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Regístrate gratis</h3>
                    <p className="text-gray-600 text-sm">
                      Crea tu perfil profesional con tus servicios y área de trabajo
                    </p>
                  </div>
                  
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-blue-600">2</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Encuentra trabajos</h3>
                    <p className="text-gray-600 text-sm">
                      Explora oportunidades de trabajo que coincidan con tu especialidad
                    </p>
                  </div>
                  
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-bold text-blue-600">3</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Contacta clientes</h3>
                    <p className="text-gray-600 text-sm">
                      Envía presupuestos y acuerda directamente con los clientes
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-3">Ventajas para ti como profesional:</h4>
                  <ul className="space-y-2 text-blue-700">
                    <li>✓ Registro gratuito con plan básico incluido</li>
                    <li>✓ Visibilidad en búsquedas locales</li>
                    <li>✓ Portfolio para mostrar tu trabajo</li>
                    <li>✓ Sistema de reseñas para construir reputación</li>
                    <li>✓ Comunicación directa con clientes</li>
                    <li>✓ Planes premium para mayor visibilidad</li>
                  </ul>
                </div>
              </section>

              {/* Información de Seguridad */}
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Tu seguridad es nuestra prioridad
                </h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Insignias en los perfiles</h3>
                    <p className="text-gray-600 text-sm">
                      Algunos perfiles muestran una insignia. Esa marca no reemplaza la consulta de referencias ni la verificación de matrícula cuando corresponda.
                    </p>
                  </div>
                  
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Contacto directo</h3>
                    <p className="text-gray-600 text-sm">
                      Consultá los canales de contacto disponibles en cada perfil.
                    </p>
                  </div>
                  
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Reseñas reales</h3>
                    <p className="text-gray-600 text-sm">
                      Consultá las reseñas publicadas en los perfiles para orientar tu decisión.
                    </p>
                  </div>
                  
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Sin pagos por adelantado</h3>
                    <p className="text-gray-600 text-sm">
                      Nunca pagues nada hasta estar completamente satisfecho con el trabajo.
                    </p>
                  </div>
                </div>
              </section>

              {/* CTA Final */}
              <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-lg p-8 text-center">
                <h2 className="text-2xl font-bold text-white mb-4">
                  ¿Listo para comenzar?
                </h2>
                <p className="text-blue-100 mb-6">
                  Únete a la comunidad de FreelancersBB y conecta con lo que necesitas
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href="/solicitar-servicio"
                    className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Solicitar un Servicio
                  </Link>
                  <Link 
                    href="/registro-profesional"
                    className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
                  >
                    Registrarme como Profesional
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
