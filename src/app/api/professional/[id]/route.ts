import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id

    // Buscar el profesional por ID en la base de datos
    let professional;
    try {
      professional = await prisma.professional.findUnique({
        where: {
          id: professionalId
        },
        include: {
          user: true,
          categories: true,
          settings: true // Incluir configuraciones si existen
        }
      })
    } catch (settingsError) {
      // Si falla por la tabla settings, intentar sin ella
      console.log('Settings table might not exist yet, fetching without it')
      professional = await prisma.professional.findUnique({
        where: {
          id: professionalId
        },
        include: {
          user: true,
          categories: true
        }
      })
    }

    if (!professional || !(professional.user as any).active) {
      return NextResponse.json(
        { error: 'Profesional no encontrado o suspendido' },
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
      profileImage: null, // Para futuras implementaciones
      portfolio: (professional as any).portfolioData || null, // Agregar portfolio
      settings: (professional as any).settings ? {
        showEmergencyService: (professional as any).settings.showEmergencyService || false,
        emergencyRate: (professional as any).settings.emergencyRate || 50,
        showAvailability: (professional as any).settings.showAvailability || false,
        workingHours: (professional as any).settings.workingHours,
        coverageArea: (professional as any).settings.coverageArea,
        showAdditionalInfo: (professional as any).settings.showAdditionalInfo || false,
        freeEstimate: (professional as any).settings.freeEstimate || false,
        writtenGuarantee: (professional as any).settings.writtenGuarantee || false,
        materialsIncluded: (professional as any).settings.materialsIncluded || false,
        paymentOnDelivery: (professional as any).settings.paymentOnDelivery || false,
        availabilityStatus: (professional as any).settings.availabilityStatus || 'available'
      } : null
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
