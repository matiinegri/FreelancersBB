import { ShieldCheck } from 'lucide-react'

interface VerificationBadgeProps {
    size?: number
    showText?: boolean
    className?: string
}

export function VerificationBadge({ size = 20, showText = false, className = '' }: VerificationBadgeProps) {
    return (
        <div className={`inline-flex items-center group relative ${className}`}>
            <ShieldCheck size={size} className="text-blue-500 fill-blue-50" />
            {showText && (
                <span className="ml-1.5 text-sm font-medium text-blue-700">
                    Verificado
                </span>
            )}

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 shadow-lg">
                Identidad verificada
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
        </div>
    )
}
