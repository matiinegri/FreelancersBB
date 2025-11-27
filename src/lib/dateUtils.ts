import { format, isToday, isYesterday, isSameYear } from 'date-fns'
import { es } from 'date-fns/locale'

export function formatDateForSeparator(dateString: string | Date): string {
    const date = new Date(dateString)

    if (isToday(date)) {
        return 'Hoy'
    }

    if (isYesterday(date)) {
        return 'Ayer'
    }

    if (isSameYear(date, new Date())) {
        return format(date, "d 'de' MMMM", { locale: es })
    }

    return format(date, "d 'de' MMMM 'de' yyyy", { locale: es })
}

export function formatTime(dateString: string | Date): string {
    return format(new Date(dateString), 'HH:mm')
}
