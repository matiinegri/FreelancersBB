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

    // Filtro por categoría
    const category = searchParams.get('category')
    if (category && category !== 'Todas las categorías') {
      where.categories = {
        some: {
          name: category
        }
      }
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
        },
        categories: true,
        settings: true // Incluir configuraciones
      },
      orderBy: [
        { isPremium: 'desc' },
        { createdAt: 'desc' }
      ]
    })

    // Formatear los datos para el frontend
    const formattedProfessionals = professionals
      .filter((prof: any) => {
        // Filtrar perfiles privados
        if (prof.settings?.profileVisibility === 'private') return false
        return true
      })
      .map((prof: any) => ({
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
        // Obtener categorías reales de la BD
        categories: prof.categories.map((cat: any) => cat.name).join(', ') || 'Sin categoría',
        // Datos de configuración
        availabilityStatus: prof.settings?.availabilityStatus || 'available',
        profileVisibility: prof.settings?.profileVisibility || 'public'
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
