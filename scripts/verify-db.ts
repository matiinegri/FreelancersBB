import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function verify() {
    try {
        console.log('🔍 Verificando estado de la base de datos...\n')

        // Check categories
        const categories = await prisma.category.findMany()
        console.log(`✅ Categorías encontradas: ${categories.length}`)
        categories.forEach(cat => {
            console.log(`   • ${cat.icon} ${cat.name}`)
        })

        // Check users
        const users = await prisma.user.findMany()
        console.log(`\n👥 Usuarios restantes: ${users.length}`)
        users.forEach(user => {
            console.log(`   • ${user.name} (${user.role})`)
        })

        // Check professionals
        const professionals = await prisma.professional.count()
        console.log(`\n🔧 Profesionales: ${professionals}`)

        // Check service requests
        const requests = await prisma.serviceRequest.count()
        console.log(`📋 Solicitudes de servicio: ${requests}`)

        console.log('\n✨ Verificación completada!')

    } catch (error) {
        console.error('❌ Error:', error)
    } finally {
        await prisma.$disconnect()
    }
}

verify()
