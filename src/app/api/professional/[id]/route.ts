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
      phone: professional.user.phone,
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

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id
    const body = await request.json()

    // Verificar que el profesional existe
    const professional = await prisma.professional.findUnique({
      where: { id: professionalId },
      include: { user: true }
    })

    if (!professional) {
      return NextResponse.json(
        { error: 'Profesional no encontrado' },
        { status: 404 }
      )
    }

    // Actualizar datos del usuario
    if (body.name || body.email || body.phone) {
      await prisma.user.update({
        where: { id: professional.userId },
        data: {
          ...(body.name && { name: body.name }),
          ...(body.email && { email: body.email }),
          ...(body.phone && { phone: body.phone })
        }
      })
    }

    // Actualizar datos del profesional
    const updatedProfessional = await prisma.professional.update({
      where: { id: professionalId },
      data: {
        ...(body.description && { description: body.description }),
        ...(body.location && { location: body.location }),
        ...(body.hourlyRate !== undefined && { hourlyRate: body.hourlyRate }),
        ...(body.experience !== undefined && { experience: body.experience })
      },
      include: {
        user: true
      }
    })

    return NextResponse.json({ 
      message: 'Perfil actualizado exitosamente',
      professional: updatedProfessional
    })

  } catch (error) {
    console.error('Error updating professional:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
