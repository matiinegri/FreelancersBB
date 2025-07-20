import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id

    // Obtener todas las reseñas del profesional
    const reviews = await prisma.review.findMany({
      where: {
        professionalId: professionalId
      },
      include: {
        reviewer: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Formatear las reseñas para el frontend
    const formattedReviews = reviews.map((review: any) => ({
      id: review.id,
      clientName: review.reviewer.name || 'Usuario',
      rating: review.rating,
      comment: review.comment,
      date: review.createdAt.toISOString(),
      service: 'Servicio completado' // Por ahora genérico
    }))

    // Calcular estadísticas
    const totalReviews = reviews.length
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / totalReviews 
      : 0

    const ratingDistribution = {
      1: reviews.filter((r: any) => r.rating === 1).length,
      2: reviews.filter((r: any) => r.rating === 2).length,
      3: reviews.filter((r: any) => r.rating === 3).length,
      4: reviews.filter((r: any) => r.rating === 4).length,
      5: reviews.filter((r: any) => r.rating === 5).length,
    }

    return NextResponse.json({
      reviews: formattedReviews,
      stats: {
        totalReviews,
        averageRating: Math.round(averageRating * 10) / 10,
        ratingDistribution
      }
    })

  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id
    const body = await request.json()
    
    const { rating, comment, clientName, clientEmail, serviceDescription } = body

    // Validar datos
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'La calificación debe ser entre 1 y 5 estrellas' },
        { status: 400 }
      )
    }

    if (!clientName || clientName.trim().length < 2) {
      return NextResponse.json(
        { error: 'El nombre debe tener al menos 2 caracteres' },
        { status: 400 }
      )
    }

    // Verificar que el profesional existe
    const professional = await prisma.professional.findUnique({
      where: { id: professionalId },
      include: {
        categories: true
      }
    })

    if (!professional) {
      return NextResponse.json(
        { error: 'Profesional no encontrado' },
        { status: 404 }
      )
    }

    // Obtener una categoría válida
    let categoryId = professional.categories[0]?.id
    if (!categoryId) {
      // Si no tiene categorías, buscar una categoría por defecto
      const defaultCategory = await prisma.category.findFirst()
      categoryId = defaultCategory?.id || 'default'
    }

    // Por ahora, crear un usuario temporal para la reseña (en producción esto debería ser diferente)
    // Buscar si ya existe un usuario con ese email
    let reviewer = await prisma.user.findUnique({
      where: { email: clientEmail || `temp_${Date.now()}@temp.com` }
    })

    if (!reviewer) {
      reviewer = await prisma.user.create({
        data: {
          email: clientEmail || `temp_${Date.now()}@temp.com`,
          name: clientName,
          role: 'CLIENT'
        }
      })
    }

    // Crear un contrato temporal para poder crear la reseña
    // En producción, esto debería ser de un contrato real
    const tempRequest = await prisma.serviceRequest.create({
      data: {
        clientId: reviewer.id,
        title: serviceDescription || 'Servicio completado',
        description: serviceDescription || 'Servicio completado',
        categoryId: categoryId,
        location: professional.location || 'No especificado',
        status: 'COMPLETED',
        professionalId: professionalId
      }
    })

    const tempContract = await prisma.contract.create({
      data: {
        requestId: tempRequest.id,
        clientId: reviewer.id,
        professionalId: professionalId,
        price: 0,
        status: 'COMPLETED',
        startDate: new Date(),
        completedDate: new Date(),
        paymentStatus: 'COMPLETED'
      }
    })

    // Crear la reseña
    const review = await prisma.review.create({
      data: {
        contractId: tempContract.id,
        reviewerId: reviewer.id,
        professionalId: professionalId,
        rating: parseInt(rating),
        comment: comment || null
      },
      include: {
        reviewer: {
          select: {
            name: true
          }
        }
      }
    })

    // Actualizar estadísticas del profesional
    const allReviews = await prisma.review.findMany({
      where: { professionalId: professionalId }
    })

    const newAverageRating = allReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / allReviews.length
    const newReviewCount = allReviews.length

    await prisma.professional.update({
      where: { id: professionalId },
      data: {
        rating: newAverageRating,
        reviewCount: newReviewCount
      }
    })

    // Formatear respuesta
    const formattedReview = {
      id: review.id,
      clientName: review.reviewer.name || 'Usuario',
      rating: review.rating,
      comment: review.comment,
      date: review.createdAt.toISOString(),
      service: serviceDescription || 'Servicio completado'
    }

    return NextResponse.json({
      review: formattedReview,
      message: 'Reseña creada exitosamente'
    })

  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
