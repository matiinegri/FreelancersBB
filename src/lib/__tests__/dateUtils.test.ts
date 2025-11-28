import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { formatDateForSeparator, formatTime } from '../dateUtils'

describe('dateUtils', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    describe('formatDateForSeparator', () => {
        it('returns "Hoy" for today', () => {
            const today = new Date(2023, 10, 15, 10, 0) // Nov 15 2023
            vi.setSystemTime(today)
            expect(formatDateForSeparator(today)).toBe('Hoy')
        })

        it('returns "Ayer" for yesterday', () => {
            const today = new Date(2023, 10, 15, 10, 0)
            vi.setSystemTime(today)
            const yesterday = new Date(2023, 10, 14, 10, 0)
            expect(formatDateForSeparator(yesterday)).toBe('Ayer')
        })

        it('returns date without year for current year', () => {
            const today = new Date(2023, 10, 15, 10, 0)
            vi.setSystemTime(today)
            const otherDate = new Date(2023, 0, 1, 10, 0) // Jan 1 2023
            expect(formatDateForSeparator(otherDate)).toBe('1 de enero')
        })

        it('returns date with year for past year', () => {
            const today = new Date(2023, 10, 15, 10, 0)
            vi.setSystemTime(today)
            const pastDate = new Date(2022, 0, 1, 10, 0) // Jan 1 2022
            expect(formatDateForSeparator(pastDate)).toBe('1 de enero de 2022')
        })
    })

    describe('formatTime', () => {
        it('formats time correctly', () => {
            const date = new Date(2023, 10, 15, 14, 30) // 14:30
            expect(formatTime(date)).toBe('14:30')
        })
    })
})
