import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Crear categorías de servicios
  const categories = [
    {
      name: 'Albañilería',
      description: 'Construcción, refacciones, mampostería y trabajos de obra',
      icon: '🏗️'
    },
    {
      name: 'Plomería',
      description: 'Instalaciones sanitarias, reparaciones y destapes',
      icon: '🔧'
    },
    {
      name: 'Electricidad',
      description: 'Instalaciones eléctricas, reparaciones y mantenimiento',
      icon: '⚡'
    },
    {
      name: 'Gas',
      description: 'Instalaciones de gas, reparaciones y certificaciones',
      icon: '🔥'
    },
    {
      name: 'Pintura',
      description: 'Pintura interior y exterior, empapelado',
      icon: '🎨'
    },
    {
      name: 'Carpintería',
      description: 'Muebles, puertas, ventanas y trabajos en madera',
      icon: '🪚'
    },
    {
      name: 'Jardinería',
      description: 'Mantenimiento de jardines, poda y paisajismo',
      icon: '🌱'
    },
    {
      name: 'Limpieza',
      description: 'Limpieza de casas, oficinas y espacios comerciales',
      icon: '🧽'
    }
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category
    })
  }

  console.log('✅ Categories seeded successfully')

  // Crear un usuario administrador de ejemplo
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@freelancersbb.com' },
    update: {},
    create: {
      email: 'admin@freelancersbb.com',
      name: 'Administrador FreelancersBB',
      role: 'ADMIN',
      verified: true
    }
  })

  console.log('✅ Admin user created')

  console.log('🎉 Seeding completed!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
