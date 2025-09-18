'use client'

import { Header } from '@/components/Header'
import Link from 'next/link'
import { ArrowLeft, Zap, Crown, Star, Check, X } from 'lucide-react'

export default function PlanesPage() {
  const plans = [
    {
      name: 'Plan Básico',
      price: 'Gratis',
      period: 'siempre',
      color: 'gray',
      icon: <Star className="w-8 h-8" />,
      popular: false,
      features: [
        'Perfil profesional básico',
        'Listado en búsquedas',
        'Contacto directo de clientes',
        'Portfolio con hasta 3 trabajos',
        'Responder a solicitudes de servicios'
      ],
      limitations: [
        'Apareces después de los planes premium',
        'Sin destacados en búsquedas',
        'Sin insignia de verificación',
        'Portfolio limitado'
      ]
    },
    {
      name: 'Plan Premium',
      price: '$2,500',
      period: '/mes',
      color: 'blue',
      icon: <Zap className="w-8 h-8" />,
      popular: true,
      features: [
        'Todo lo del Plan Básico',
        'Apareces en los primeros resultados',
        'Insignia "Premium" en tu perfil',
        'Portfolio ilimitado',
        'Estadísticas detalladas',
        'Soporte prioritario',
        'Destacado en categorías'
      ],
      limitations: []
    },
    {
      name: 'Plan Pro',
      price: '$4,000',
      period: '/mes',
      color: 'purple',
      icon: <Crown className="w-8 h-8" />,
      popular: false,
      features: [
        'Todo lo del Plan Premium',
        'Perfil destacado en la página principal',
        'Insignia "Pro Verificado"',
        'Promoción en redes sociales',
        'Acceso a trabajos exclusivos',
        'Gestor de cuenta dedicado',
        'Analytics avanzados',
        'Prioridad máxima en búsquedas'
      ],
      limitations: []
    }
  ]

  const getColorClasses = (color: string, variant: 'bg' | 'text' | 'border') => {
    const colorMap = {
      gray: { bg: 'bg-gray-600', text: 'text-gray-600', border: 'border-gray-200' },
      blue: { bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-200' },
      purple: { bg: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-200' }
    }
    return colorMap[color as keyof typeof colorMap][variant]
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link 
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-8"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver al inicio
          </Link>

          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Planes para Profesionales
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Elige el plan que mejor se adapte a tus necesidades y haz crecer tu negocio en Bahía Blanca
            </p>
          </div>

          {/* Plans Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <div 
                key={plan.name}
                className={`relative bg-white rounded-2xl shadow-lg overflow-hidden ${
                  plan.popular ? 'ring-2 ring-blue-500 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-blue-500 text-white text-center py-2 text-sm font-semibold">
                    MÁS POPULAR
                  </div>
                )}
                
                <div className={`p-8 ${plan.popular ? 'pt-12' : ''}`}>
                  {/* Header */}
                  <div className="text-center mb-8">
                    <div className={`inline-flex items-center justify-center w-16 h-16 ${getColorClasses(plan.color, 'bg')} rounded-full text-white mb-4`}>
                      {plan.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      {plan.period && (
                        <span className="text-gray-500 ml-1">{plan.period}</span>
                      )}
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-4 mb-8">
                    <h4 className="font-semibold text-gray-900">Incluye:</h4>
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-600">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Limitations */}
                  {plan.limitations.length > 0 && (
                    <div className="space-y-4 mb-8">
                      <h4 className="font-semibold text-gray-900">Limitaciones:</h4>
                      {plan.limitations.map((limitation, idx) => (
                        <div key={idx} className="flex items-start">
                          <X className="w-5 h-5 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-500 text-sm">{limitation}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                      plan.color === 'gray'
                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        : plan.color === 'blue'
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-purple-600 text-white hover:bg-purple-700'
                    }`}
                  >
                    {plan.price === 'Gratis' ? 'Comenzar Gratis' : 'Elegir Plan'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Preguntas Frecuentes
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">¿Puedo cambiar de plan en cualquier momento?</h3>
                <p className="text-gray-600 text-sm mb-6">
                  Sí, puedes cambiar tu plan cuando quieras. Los cambios se reflejan inmediatamente y se prorratea el costo.
                </p>
                
                <h3 className="font-semibold text-gray-900 mb-3">¿Qué métodos de pago aceptan?</h3>
                <p className="text-gray-600 text-sm mb-6">
                  Aceptamos transferencias bancarias, MercadoPago y tarjetas de crédito/débito.
                </p>
                
                <h3 className="font-semibold text-gray-900 mb-3">¿Hay contrato de permanencia?</h3>
                <p className="text-gray-600 text-sm">
                  No, todos nuestros planes son sin permanencia. Puedes cancelar cuando quieras.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">¿Cómo funciona la verificación?</h3>
                <p className="text-gray-600 text-sm mb-6">
                  Verificamos tu identidad, experiencia y referencias para darte la insignia de verificación.
                </p>
                
                <h3 className="font-semibold text-gray-900 mb-3">¿Puedo probar el plan premium?</h3>
                <p className="text-gray-600 text-sm mb-6">
                  Sí, ofrecemos 7 días gratis del plan premium para nuevos profesionales.
                </p>
                
                <h3 className="font-semibold text-gray-900 mb-3">¿Hay descuentos por pago anual?</h3>
                <p className="text-gray-600 text-sm">
                  Sí, pagando anualmente obtienes 2 meses gratis en planes premium y pro.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
              <h2 className="text-3xl font-bold mb-4">
                ¿Necesitas ayuda para elegir?
              </h2>
              <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                Nuestro equipo está aquí para ayudarte a encontrar el plan perfecto para tu negocio
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href="/registro-profesional"
                  className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Comenzar Ahora
                </Link>
                <button className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                  Contactar Ventas
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
