'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
            <div className="text-center max-w-md mx-auto">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="text-red-600" size={40} />
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-4">¡Ups! Algo salió mal</h2>
                <p className="text-gray-600 mb-8">
                    Ha ocurrido un error inesperado. Nuestro equipo ha sido notificado.
                    Por favor, intenta recargar la página.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={reset}
                        className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        <RefreshCw className="mr-2" size={20} />
                        Intentar de nuevo
                    </button>
                    <Link
                        href="/"
                        className="flex items-center justify-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    >
                        <Home className="mr-2" size={20} />
                        Ir al Inicio
                    </Link>
                </div>
            </div>
        </div>
    )
}
