import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        // Obtener reseñas con rating >= 4 y que tengan comentario
        const reviews = await prisma.review.findMany({
            where: {
                rating: { gte: 4 },
                comment: { not: null }
            },
            orderBy: [
                { rating: 'desc' },
                { createdAt: 'desc' }
            ],
            take: 10,
            include: {
                reviewer: {
                    select: {
                        name: true
                    }
                },
                professional: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                avatar: true
                            }
                        },
                        categories: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        })

        // Formatear las reseñas para el frontend
        const formattedReviews = reviews.map(review => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment,
            date: review.createdAt.toISOString(),
            clientName: review.reviewer.name || 'Cliente',
            professionalName: review.professional.user.name || 'Profesional',
            professionalAvatar: review.professional.user.avatar,
            professionalCategory: review.professional.categories[0]?.name || 'Servicios'
        }))

        return NextResponse.json(formattedReviews)
    } catch (error) {
        console.error('Error fetching featured reviews:', error)
        return NextResponse.json([], { status: 200 })
    }
}
