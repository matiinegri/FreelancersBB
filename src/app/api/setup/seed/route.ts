import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('=== SEED API START ===')
    
    // Conectar a la base de datos
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    // Limpiar datos existentes
    console.log('Clearing existing data...')
    await prisma.review.deleteMany()
    await prisma.serviceRequest.deleteMany()
    await prisma.professional.deleteMany()
    await prisma.user.deleteMany()
    console.log('✅ Existing data cleared')

    // Crear usuarios de prueba
    console.log('Creating test users...')
    
    const client1 = await prisma.user.create({
      data: {
        email: 'maria.gonzalez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'María González',
        phone: '+54 291 456-7890',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('✅ Client 1 created:', client1.email)

    const client2 = await prisma.user.create({
      data: {
        email: 'carlos.lopez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Carlos López',
        phone: '+54 291 567-8901',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('✅ Client 2 created:', client2.email)

    // Crear un profesional
    const professionalUser = await prisma.user.create({
      data: {
        email: 'juan.plomero@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Juan Rodríguez',
        phone: '+54 291 123-4567',
        role: 'PROFESSIONAL',
        verified: true,
      }
    })
    console.log('✅ Professional user created:', professionalUser.email)

    // Crear perfil de profesional
    const professional = await prisma.professional.create({
      data: {
        userId: professionalUser.id,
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
    console.log('✅ Professional profile created')

    // Crear una reseña de ejemplo
    const review = await prisma.review.create({
      data: {
        contractId: 'contract-example-1',
        reviewerId: client1.id,
        professionalId: professional.id,
        rating: 5,
        comment: 'Excelente trabajo! Muy profesional y puntual.',
      }
    })
    console.log('✅ Example review created')

    console.log('=== SEED COMPLETED SUCCESSFULLY ===')

    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos poblada exitosamente con datos de prueba',
      data: {
        users: {
          clients: 2,
          professionals: 1
        },
        testAccounts: [
          { email: 'maria.gonzalez@email.com', password: '123456', role: 'Cliente' },
          { email: 'carlos.lopez@email.com', password: '123456', role: 'Cliente' },
          { email: 'juan.plomero@email.com', password: '123456', role: 'Profesional' }
        ]
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    return NextResponse.json(
      { 
        error: 'Error poblando la base de datos',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
