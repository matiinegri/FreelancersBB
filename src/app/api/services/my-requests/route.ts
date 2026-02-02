import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')

        if (!userId) {
            return NextResponse.json(
                { error: 'Usuario no especificado' },
                { status: 400 }
            )
        }

        // Verificar que el usuario existe
        const user = await prisma.user.findUnique({
            where: { id: userId }
        })

        if (!user) {
            return NextResponse.json(
                { error: 'Usuario no encontrado' },
                { status: 404 }
            )
        }

        // Obtener las solicitudes del cliente
        const requests = await prisma.serviceRequest.findMany({
            where: {
                clientId: userId
            },
            include: {
                category: {
                    select: {
                        name: true,
                        icon: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json(requests)

    } catch (error) {
        console.error('Error fetching my requests:', error)
        return NextResponse.json(
            { error: 'Error interno del servidor' },
            { status: 500 }
        )
    }
}
