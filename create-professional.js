const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function createProfessional() {
  try {
    // Primero verificar si el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: 'demo-user-123' }
    })

    if (!user) {
      console.log('Usuario demo-user-123 no existe, creándolo...')
      await prisma.user.create({
        data: {
          id: 'demo-user-123',
          email: 'demo@example.com',
          name: 'Usuario Demo',
          phone: '2291234567',
          role: 'PROFESSIONAL'
        }
      })
    }

    // Verificar si ya existe un profesional para este usuario
    const existingProfessional = await prisma.professional.findUnique({
      where: { userId: 'demo-user-123' }
    })

    if (existingProfessional) {
      console.log('Ya existe un profesional para este usuario:', existingProfessional.id)
      return
    }

    // Crear el profesional
    const professional = await prisma.professional.create({
      data: {
        userId: 'demo-user-123',
        description: 'Profesional de demostración',
        experience: 5,
        location: 'Bahía Blanca',
        hourlyRate: 25000
      }
    })

    console.log('Profesional creado exitosamente:', professional.id)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createProfessional()
