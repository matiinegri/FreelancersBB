import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('Starting database seed...')

    // Limpiar datos existentes
    await prisma.review.deleteMany()
    await prisma.serviceRequest.deleteMany()
    await prisma.professional.deleteMany()
    await prisma.user.deleteMany()

    console.log('Existing data cleared')

    // Crear usuarios clientes
    const clients = await Promise.all([
      prisma.user.create({
        data: {
          email: 'maria.gonzalez@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'María González',
          phone: '+54 291 456-7890',
          role: 'CLIENT',
          verified: true,
        }
      }),
      prisma.user.create({
        data: {
          email: 'carlos.lopez@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'Carlos López',
          phone: '+54 291 567-8901',
          role: 'CLIENT',
          verified: true,
        }
      }),
      prisma.user.create({
        data: {
          email: 'ana.martinez@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'Ana Martínez',
          phone: '+54 291 678-9012',
          role: 'CLIENT',
          verified: true,
        }
      })
    ])

    console.log('Clients created:', clients.length)

    // Crear usuarios profesionales
    const professionals = await Promise.all([
      prisma.user.create({
        data: {
          email: 'juan.plomero@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'Juan Rodríguez',
          phone: '+54 291 123-4567',
          role: 'PROFESSIONAL',
          verified: true,
          profile: {
            create: {
              description: 'Plomero con más de 15 años de experiencia en instalaciones y reparaciones. Especializado en sistemas de agua caliente y cloacas.',
              experience: 15,
              location: 'Bahía Blanca Centro',
              hourlyRate: 3500,
              availability: true,
              verified: true,
              verifiedAt: new Date(),
              totalJobs: 127,
              rating: 4.8,
              reviewCount: 23,
              isPremium: true,
              premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
            }
          }
        },
        include: { profile: true }
      }),
      prisma.user.create({
        data: {
          email: 'sofia.electricista@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'Sofía Fernández',
          phone: '+54 291 234-5678',
          role: 'PROFESSIONAL',
          verified: true,
          profile: {
            create: {
              description: 'Electricista matriculada con especialización en instalaciones domiciliarias e industriales. Trabajos garantizados.',
              experience: 8,
              location: 'Bahía Blanca Norte',
              hourlyRate: 4000,
              availability: true,
              verified: true,
              verifiedAt: new Date(),
              totalJobs: 89,
              rating: 4.9,
              reviewCount: 18,
              isPremium: false,
            }
          }
        },
        include: { profile: true }
      }),
      prisma.user.create({
        data: {
          email: 'miguel.albañil@email.com',
          password: await bcrypt.hash('123456', 10),
          name: 'Miguel Herrera',
          phone: '+54 291 345-6789',
          role: 'PROFESSIONAL',
          verified: true,
          profile: {
            create: {
              description: 'Maestro mayor de obras con amplia experiencia en construcción y refacciones. Especialista en albañilería fina.',
              experience: 20,
              location: 'Bahía Blanca Sur',
              hourlyRate: 3800,
              availability: true,
              verified: true,
              verifiedAt: new Date(),
              totalJobs: 156,
              rating: 4.7,
              reviewCount: 31,
              isPremium: true,
              premiumUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 días
            }
          }
        },
        include: { profile: true }
      })
    ])

    console.log('Professionals created:', professionals.length)

    // Crear algunas reseñas
    await Promise.all([
      prisma.review.create({
        data: {
          contractId: 'contract-1',
          reviewerId: clients[0].id,
          professionalId: professionals[0].profile!.id,
          rating: 5,
          comment: 'Excelente trabajo! Muy profesional y puntual. Solucionó el problema de la cañería en tiempo récord.'
        }
      }),
      prisma.review.create({
        data: {
          contractId: 'contract-2',
          reviewerId: clients[1].id,
          professionalId: professionals[1].profile!.id,
          rating: 5,
          comment: 'Sofía es muy profesional. Hizo toda la instalación eléctrica de mi casa nueva. Recomendada 100%.'
        }
      }),
      prisma.review.create({
        data: {
          contractId: 'contract-3',
          reviewerId: clients[2].id,
          professionalId: professionals[2].profile!.id,
          rating: 4,
          comment: 'Buen trabajo en la reforma del baño. Muy prolijo y cumplió con los tiempos acordados.'
        }
      })
    ])

    console.log('Reviews created')

    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos poblada exitosamente',
      data: {
        clients: clients.length,
        professionals: professionals.length,
        reviews: 3
      }
    })

  } catch (error) {
    console.error('Database seed error:', error)
    return NextResponse.json(
      { 
        error: 'Error poblando la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
