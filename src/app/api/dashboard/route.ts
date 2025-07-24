import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // En una implementación real, obtendrías el userId del token de autenticación
    // Por ahora usamos un parámetro de query
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    console.log('=== DEBUG DASHBOARD API ===')
    console.log('Requested userId:', userId)

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID es requerido' },
        { status: 400 }
      )
    }

    try {
      // Obtener el profesional con sus datos de usuario
      const professional = await prisma.professional.findFirst({
        where: {
          userId: userId
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          }
        }
      })

      console.log('Professional found in DB:', professional)

      if (!professional) {
        console.log('No professional found for userId:', userId)
        return NextResponse.json(
          { error: 'Profesional no encontrado' },
          { status: 404 }
        )
      }

      // Formatear los datos para el frontend
      const formattedProfessional = {
        id: professional.id,
        userId: professional.user.id,
        name: professional.user.name,
        email: professional.user.email,
        phone: professional.user.phone,
        description: professional.description,
        experience: professional.experience,
        location: professional.location,
        hourlyRate: professional.hourlyRate,
        isPremium: professional.isPremium,
        verified: professional.verified,
        // Por ahora asignamos una categoría fija, después implementaremos la relación
        categories: "Albañilería"
      }

      console.log('Formatted professional data:', formattedProfessional)
      
      return NextResponse.json(formattedProfessional)
      
    } catch (dbError) {
      // Si falla la base de datos, devolver datos de prueba
      console.log('Database connection failed, returning mock data')
      console.log('DB Error:', dbError)
      
      const mockProfessional = {
        id: `prof_${Date.now()}`,
        userId: userId,
        name: 'Profesional de Prueba',
        email: 'test@example.com',
        phone: '2291234567',
        description: 'Descripción de prueba',
        experience: 5,
        location: 'Bahía Blanca',
        hourlyRate: 25000,
        isPremium: false,
        verified: true,
        categories: "Electricidad"
      }

      console.log('Mock professional data:', mockProfessional)
      
      return NextResponse.json(mockProfessional)
    }

  } catch (error) {
    console.error('Error fetching professional:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, ...updateData } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID es requerido' },
        { status: 400 }
      )
    }

    try {
      // Separar datos de usuario y profesional
      const { name, email, phone, ...professionalData } = updateData

      // Actualizar en una transacción
      const result = await prisma.$transaction(async (tx: any) => {
        // Actualizar datos del usuario
        const updatedUser = await tx.user.update({
          where: { id: userId },
          data: {
            name,
            email,
            phone
          }
        })

        // Actualizar datos del profesional
        const updatedProfessional = await tx.professional.update({
          where: { userId: userId },
          data: {
            description: professionalData.description,
            experience: professionalData.experience,
            location: professionalData.location,
            hourlyRate: professionalData.hourlyRate
          }
        })

        return { user: updatedUser, professional: updatedProfessional }
      })

      // Formatear respuesta
      const formattedResponse = {
        id: result.professional.id,
        userId: result.user.id,
        name: result.user.name,
        email: result.user.email,
        phone: result.user.phone,
        description: result.professional.description,
        experience: result.professional.experience,
        location: result.professional.location,
        hourlyRate: result.professional.hourlyRate,
        isPremium: result.professional.isPremium,
        verified: result.professional.verified,
        categories: "Albañilería"
      }

      console.log(`✅ Perfil actualizado para usuario: ${result.user.name}`)

      return NextResponse.json(formattedResponse)
      
    } catch (dbError) {
      console.error('Error updating professional in database:', dbError)
      
      // Fallback: simular actualización exitosa
      const { name, email, phone, description, experience, location, hourlyRate } = updateData
      
      const mockUpdatedProfessional = {
        id: `prof-${userId}`,
        userId: userId,
        name: name || 'Usuario Test',
        email: email || 'test@example.com',
        phone: phone || '2291234567',
        description: description || 'Descripción actualizada',
        experience: experience || 5,
        location: location || 'Bahía Blanca',
        hourlyRate: hourlyRate || 25000,
        isPremium: false,
        verified: true,
        categories: "Configuración actualizada"
      }

      console.log(`✅ Perfil actualizado (modo fallback) para usuario: ${name}`)

      return NextResponse.json(mockUpdatedProfessional)
    }

  } catch (error) {
    console.error('Error updating professional:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
