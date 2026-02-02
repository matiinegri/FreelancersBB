import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
    try {
        // Verificar que el usuario es admin
        const userId = request.headers.get('x-user-id')
        if (!userId) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { id: userId }
        })

        if (!user || user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
        }

        // Obtener parámetros de filtro
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')
        const category = searchParams.get('category')

        // Construir filtros
        const where: any = {}
        if (status) {
            where.status = status
        }
        if (category) {
            where.categoryId = category
        }

        // Obtener todas las solicitudes de servicio
        const serviceRequests = await prisma.serviceRequest.findMany({
            where,
            include: {
                category: {
                    select: {
                        name: true,
                        icon: true
                    }
                },
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                },
                professional: {
                    select: {
                        id: true,
                        user: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json({ serviceRequests })

    } catch (error) {
        console.error('Error fetching service requests for admin:', error)
        return NextResponse.json(
            { error: 'Error interno del servidor' },
            { status: 500 }
        )
    }
}
