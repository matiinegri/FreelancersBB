import { Star } from 'lucide-react'

interface PremiumBadgeProps {
    size?: number
    showText?: boolean
    className?: string
}

export function PremiumBadge({ size = 20, showText = false, className = '' }: PremiumBadgeProps) {
    return (
        <div className={`inline-flex items-center group relative ${className}`}>
            <Star size={size} className="text-yellow-500 fill-yellow-100" />
            {showText && (
                <span className="ml-1.5 text-sm font-medium text-yellow-700">
                    Premium
                </span>
            )}

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 shadow-lg">
                Profesional Premium
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
        </div>
    )
}
