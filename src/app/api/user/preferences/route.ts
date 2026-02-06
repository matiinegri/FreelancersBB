import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

// GET - Obtener preferencias del usuario
export async function GET() {
    try {
        const cookieStore = cookies()
        const userId = cookieStore.get('userId')?.value

        if (!userId) {
            return NextResponse.json({ theme: null })
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { themePreference: true }
        })

        return NextResponse.json({
            theme: user?.themePreference || 'light'
        })
    } catch (error) {
        console.error('Error getting preferences:', error)
        return NextResponse.json({ theme: 'light' })
    }
}

// POST - Guardar preferencias del usuario
export async function POST(request: Request) {
    try {
        const cookieStore = cookies()
        const userId = cookieStore.get('userId')?.value

        if (!userId) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
        }

        const { theme } = await request.json()

        if (!['light', 'dark'].includes(theme)) {
            return NextResponse.json({ error: 'Tema inválido' }, { status: 400 })
        }

        await prisma.user.update({
            where: { id: userId },
            data: { themePreference: theme }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error saving preferences:', error)
        return NextResponse.json({ error: 'Error al guardar' }, { status: 500 })
    }
}
