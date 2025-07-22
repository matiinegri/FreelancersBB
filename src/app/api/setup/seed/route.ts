import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('Starting database seed...')

    // Verificar que podemos conectar
    await prisma.$connect()
    console.log('Database connected for seeding')

    // Limpiar datos existentes de manera segura
    try {
      console.log('Clearing existing data...')
      await prisma.review.deleteMany()
      console.log('Reviews cleared')
    } catch (e) {
      console.log('Reviews table not found or empty:', e)
    }

    try {
      await prisma.serviceRequest.deleteMany()
      console.log('Service requests cleared')
    } catch (e) {
      console.log('Service requests table not found or empty:', e)
    }

    try {
      await prisma.professional.deleteMany()
      console.log('Professionals cleared')
    } catch (e) {
      console.log('Professionals table not found or empty:', e)
    }

    try {
      await prisma.user.deleteMany()
      console.log('Users cleared')
    } catch (e) {
      console.log('Users table not found or empty:', e)
    }

    console.log('Starting to create users...')

    // Crear usuarios uno por uno para mejor debugging
    const client1 = await prisma.user.create({
      data: {
        id: 'client-1',
        email: 'maria.gonzalez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'María González',
        phone: '+54 291 456-7890',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('Client 1 created:', client1.id)

    const client2 = await prisma.user.create({
      data: {
        id: 'client-2',
        email: 'carlos.lopez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Carlos López',
        phone: '+54 291 567-8901',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('Client 2 created:', client2.id)

    // Crear un profesional básico
    const professional1User = await prisma.user.create({
      data: {
        id: 'prof-1',
        email: 'juan.plomero@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Juan Rodríguez',
        phone: '+54 291 123-4567',
        role: 'PROFESSIONAL',
        verified: true,
      }
    })
    console.log('Professional user created:', professional1User.id)

    // Crear perfil de profesional
    const professional1 = await prisma.professional.create({
      data: {
        id: 'prof-profile-1',
        userId: professional1User.id,
        description: 'Plomero con más de 15 años de experiencia en instalaciones y reparaciones.',
        experience: 15,
        location: 'Bahía Blanca Centro',
        hourlyRate: 3500,
        availability: true,
        verified: true,
        verifiedAt: new Date(),
        totalJobs: 50,
        rating: 4.8,
        reviewCount: 10,
        isPremium: true,
        premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }
    })
    console.log('Professional profile created:', professional1.id)

    // Crear una reseña simple
    try {
      const review1 = await prisma.review.create({
        data: {
          id: 'review-1',
          contractId: 'contract-1',
          reviewerId: client1.id,
          professionalId: professional1.id,
          rating: 5,
          comment: 'Excelente trabajo! Muy profesional y puntual.',
        }
      })
      console.log('Review created:', review1.id)
    } catch (reviewError) {
      console.log('Could not create review (optional):', reviewError)
    }

    console.log('Database seeding completed successfully')

    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos poblada exitosamente',
      data: {
        clients: 2,
        professionals: 1,
        reviews: 1
      }
    })

  } catch (error) {
    console.error('Database seed error:', error)
    
    // Log detalles específicos del error
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    return NextResponse.json(
      { 
        error: 'Error poblando la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error',
        type: error instanceof Error ? error.constructor.name : typeof error
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
