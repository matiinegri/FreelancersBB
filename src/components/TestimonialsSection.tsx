'use client'

import { useState, useEffect, useCallback } from 'react'
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react'

// Testimonios estáticos de ejemplo
const staticTestimonials = [
    {
        id: '1',
        rating: 5,
        comment: 'Excelente servicio! El electricista llegó puntual, fue muy profesional y resolvió el problema rápidamente. El precio fue justo y quedó todo perfecto. Muy recomendable.',
        clientName: 'María García',
        professionalName: 'Carlos Rodríguez',
        professionalCategory: 'Electricidad'
    },
    {
        id: '2',
        rating: 5,
        comment: 'Contraté un plomero por una pérdida urgente y en menos de una hora ya estaba en mi casa. Trabajo impecable, limpio y ordenado. Sin duda lo volvería a contratar.',
        clientName: 'Roberto Fernández',
        professionalName: 'Miguel Ángel López',
        professionalCategory: 'Plomería'
    },
    {
        id: '3',
        rating: 5,
        comment: 'Me instalaron el aire acondicionado en tiempo récord. El técnico explicó todo el proceso y me dio consejos para el mantenimiento. Muy satisfecha con el servicio.',
        clientName: 'Laura Martínez',
        professionalName: 'Diego Sánchez',
        professionalCategory: 'Instalación de AA'
    },
    {
        id: '4',
        rating: 5,
        comment: 'Necesitaba un gasista matriculado urgente para revisar una conexión y gracias a esta plataforma lo encontré el mismo día. Profesional, puntual y confiable.',
        clientName: 'Juan Pablo Torres',
        professionalName: 'Martín Gómez',
        professionalCategory: 'Gas'
    },
    {
        id: '5',
        rating: 4,
        comment: 'Hicieron la mudanza de mi departamento sin ningún problema. Cuidadosos con los muebles y muy eficientes. Recomiendo el servicio.',
        clientName: 'Analía Pereyra',
        professionalName: 'Mudanzas Bahía',
        professionalCategory: 'Mudanzas'
    }
]

export function TestimonialsSection() {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)

    const goToNext = useCallback(() => {
        setCurrentIndex(prev => (prev + 1) % staticTestimonials.length)
    }, [])

    const goToPrev = () => {
        setCurrentIndex(prev => (prev - 1 + staticTestimonials.length) % staticTestimonials.length)
    }

    // Auto-rotate testimonials
    useEffect(() => {
        if (!isAutoPlaying) return

        const interval = setInterval(() => {
            goToNext()
        }, 5000)

        return () => clearInterval(interval)
    }, [isAutoPlaying, goToNext])

    const currentTestimonial = staticTestimonials[currentIndex]

    return (
        <section className="py-16 bg-gradient-to-b from-white to-gray-50 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-4xl mx-auto px-4">
                <div className="text-center mb-12">
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                        ⭐ Lo que dicen nuestros clientes
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                        Historias reales de clientes satisfechos en Bahía Blanca
                    </p>
                </div>

                {/* Carousel */}
                <div
                    className="relative"
                    onMouseEnter={() => setIsAutoPlaying(false)}
                    onMouseLeave={() => setIsAutoPlaying(true)}
                >
                    {/* Navigation Buttons */}
                    <button
                        onClick={goToPrev}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 p-2 rounded-full bg-white dark:bg-slate-800 shadow-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        aria-label="Anterior testimonio"
                    >
                        <ChevronLeft size={24} className="text-gray-600 dark:text-gray-400" />
                    </button>
                    <button
                        onClick={goToNext}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 p-2 rounded-full bg-white dark:bg-slate-800 shadow-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        aria-label="Siguiente testimonio"
                    >
                        <ChevronRight size={24} className="text-gray-600 dark:text-gray-400" />
                    </button>

                    {/* Testimonial Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 md:p-10 relative overflow-hidden">
                        {/* Quote Icon */}
                        <Quote
                            size={80}
                            className="absolute -top-4 -left-4 text-blue-100 dark:text-blue-900/30 transform rotate-180"
                        />

                        <div className="relative z-10">
                            {/* Stars */}
                            <div className="flex justify-center mb-6">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={24}
                                        className={i < currentTestimonial.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}
                                        fill={i < currentTestimonial.rating ? 'currentColor' : 'none'}
                                    />
                                ))}
                            </div>

                            {/* Comment */}
                            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 text-center mb-8 leading-relaxed italic">
                                &ldquo;{currentTestimonial.comment}&rdquo;
                            </p>

                            {/* Client Info */}
                            <div className="flex items-center justify-center">
                                <div className="text-center">
                                    <p className="font-semibold text-gray-900 dark:text-white text-lg">
                                        {currentTestimonial.clientName}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        sobre <span className="font-medium text-blue-600 dark:text-blue-400">{currentTestimonial.professionalName}</span>
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                        {currentTestimonial.professionalCategory}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dots Indicator */}
                    <div className="flex justify-center mt-6 space-x-2">
                        {staticTestimonials.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                className={`w-2 h-2 rounded-full transition-all ${index === currentIndex
                                    ? 'w-6 bg-blue-600'
                                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400'
                                    }`}
                                aria-label={`Ir al testimonio ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
