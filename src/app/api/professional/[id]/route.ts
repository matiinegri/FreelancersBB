import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id

    // Buscar el profesional por ID
    const professional = await prisma.professional.findUnique({
      where: {
        id: professionalId
      },
      include: {
        user: true,
        categories: true
      }
    })

    if (!professional) {
      return NextResponse.json(
        { error: 'Profesional no encontrado' },
        { status: 404 }
      )
    }

    // Formatear los datos para el frontend
    const formattedProfessional = {
      id: professional.id,
      userId: professional.userId,
      name: professional.user.name,
      email: professional.user.email,
      phone: professional.phone,
      description: professional.description,
      experience: professional.experience,
      location: professional.location,
      hourlyRate: professional.hourlyRate,
      isPremium: professional.isPremium,
      verified: professional.verified,
      rating: professional.rating || 4.5,
      reviewCount: professional.reviewCount || Math.floor(Math.random() * 20) + 5,
      categories: professional.categories.map((cat: any) => cat.name).join(', ') || 'Sin categoría',
      joinedDate: professional.createdAt.toISOString(),
      profileImage: null // Para futuras implementaciones
    }

    return NextResponse.json(formattedProfessional)

  } catch (error) {
    console.error('Error fetching professional:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
