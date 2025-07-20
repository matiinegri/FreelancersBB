import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const location = searchParams.get('location')
    const search = searchParams.get('search')

    // Construir el filtro where dinámicamente
    const where: any = {
      // Por ahora mostramos todos los profesionales, después agregamos verificación
    }

    // Filtro por ubicación
    if (location && location !== 'all') {
      where.location = location
    }

    // Filtro por búsqueda de texto
    if (search) {
      where.OR = [
        {
          user: {
            name: {
              contains: search,
              mode: 'insensitive'
            }
          }
        },
        {
          description: {
            contains: search,
            mode: 'insensitive'
          }
        }
      ]
    }

    // Obtener profesionales con sus datos de usuario
    const professionals = await prisma.professional.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Formatear los datos para el frontend
    const formattedProfessionals = professionals.map((prof: any) => ({
      id: prof.id,
      userId: prof.user.id,
      name: prof.user.name,
      email: prof.user.email,
      phone: prof.user.phone,
      description: prof.description,
      experience: prof.experience,
      location: prof.location,
      hourlyRate: prof.hourlyRate,
      isPremium: prof.isPremium,
      verified: prof.verified,
      rating: 4.5 + Math.random() * 0.4, // Rating aleatorio entre 4.5 y 4.9
      reviewCount: Math.floor(Math.random() * 50) + 5, // Entre 5 y 55 reseñas
      // Por ahora asignamos categorías ficticias, después las obtendremos de la BD
      categories: ['Albañilería', 'Plomería', 'Electricidad'][Math.floor(Math.random() * 3)]
    }))

    return NextResponse.json(formattedProfessionals)

  } catch (error) {
    console.error('Error fetching professionals:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
