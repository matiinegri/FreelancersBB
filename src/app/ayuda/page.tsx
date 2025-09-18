'use client'

import { Header } from '@/components/Header'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react'

export default function AyudaPage() {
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
                Centro de Ayuda
              </h1>
              <p className="text-blue-100 mt-2">
                Estamos aquí para ayudarte. Encuentra respuestas o contáctanos directamente.
              </p>
            </div>

            <div className="px-8 py-8">
              {/* Contacto directo */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Contacto Directo
                </h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <div className="flex items-center mb-4">
                      <MessageCircle className="w-6 h-6 text-green-600 mr-3" />
                      <h3 className="font-semibold text-gray-900">WhatsApp</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      Respuesta rápida en horario comercial
                    </p>
                    <a 
                      href="https://wa.me/5492914000000" 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors inline-block"
                    >
                      Contactar por WhatsApp
                    </a>
                  </div>
                  
                  <div className="p-6 border border-gray-200 rounded-lg">
                    <div className="flex items-center mb-4">
                      <Mail className="w-6 h-6 text-blue-600 mr-3" />
                      <h3 className="font-semibold text-gray-900">Email</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      Respondemos en menos de 24 horas
                    </p>
                    <a 
                      href="mailto:ayuda@freelancersbb.com"
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block"
                    >
                      ayuda@freelancersbb.com
                    </a>
                  </div>
                </div>
              </section>

              {/* FAQ */}
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Preguntas Frecuentes
                </h2>
                
                <div className="space-y-6">
                  {/* Para Clientes */}
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Para Clientes
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Es gratis para los clientes?</h4>
                        <p className="text-gray-600 text-sm">
                          Sí, el uso de la plataforma es completamente gratuito para los clientes. Solo pagas directamente al profesional por el servicio contratado.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Cómo garantizan la calidad de los profesionales?</h4>
                        <p className="text-gray-600 text-sm">
                          Verificamos la identidad, experiencia y referencias de todos nuestros profesionales. Además, contamos con un sistema de reseñas verificadas.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Qué hago si tengo un problema con un profesional?</h4>
                        <p className="text-gray-600 text-sm">
                          Contáctanos inmediatamente por WhatsApp o email. Mediamos en conflictos y tomamos medidas cuando es necesario.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Para Profesionales */}
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Para Profesionales
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Cómo me registro como profesional?</h4>
                        <p className="text-gray-600 text-sm">
                          Completa el formulario de registro con tus datos personales, experiencia y especialidades. Luego verificamos tu información antes de activar tu perfil.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Cuánto cobran por usar la plataforma?</h4>
                        <p className="text-gray-600 text-sm">
                          El plan básico es gratuito. Los planes premium tienen costo mensual pero te dan mayor visibilidad y herramientas adicionales.
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">¿Cómo recibo los pagos?</h4>
                        <p className="text-gray-600 text-sm">
                          Los pagos se acuerdan directamente con el cliente. No manejamos dinero, facilitamos el contacto y la confianza.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Horarios */}
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Horarios de Atención
                </h2>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center mb-4">
                    <Clock className="w-6 h-6 text-gray-600 mr-3" />
                    <h3 className="font-semibold text-gray-900">Soporte al Cliente</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">Lunes a Viernes</p>
                      <p className="text-gray-600">9:00 - 18:00 hs</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Sábados</p>
                      <p className="text-gray-600">9:00 - 13:00 hs</p>
                    </div>
                  </div>
                  <p className="text-gray-500 text-xs mt-4">
                    * Fuera de estos horarios puedes escribirnos y te responderemos en el próximo horario hábil
                  </p>
                </div>
              </section>

              {/* Ubicación */}
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Nuestra Ubicación
                </h2>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="flex items-center mb-4">
                    <MapPin className="w-6 h-6 text-red-600 mr-3" />
                    <h3 className="font-semibold text-gray-900">FreelancersBB</h3>
                  </div>
                  <p className="text-gray-600 mb-4">
                    Bahía Blanca, Buenos Aires<br />
                    Argentina
                  </p>
                  <p className="text-gray-500 text-sm">
                    Somos una empresa local comprometida con el crecimiento de nuestra ciudad.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
