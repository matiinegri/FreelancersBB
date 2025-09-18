// Script para limpiar la base de datos y prepararla para producción
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function cleanDatabase() {
  console.log('🧹 Iniciando limpieza de base de datos...')
  
  try {
    // Eliminar todos los datos de prueba, manteniendo solo las categorías
    console.log('📋 Eliminando solicitudes de servicios...')
    await prisma.serviceRequest.deleteMany({})
    
    console.log('💼 Eliminando perfiles profesionales...')
    await prisma.professional.deleteMany({})
    
    console.log('👥 Eliminando usuarios...')
    await prisma.user.deleteMany({})
    
    console.log('📊 Verificando categorías...')
    const categoriesCount = await prisma.category.count()
    console.log(`   - ${categoriesCount} categorías mantenidas`)
    
    console.log('')
    console.log('✅ Base de datos limpiada exitosamente!')
    console.log('')
    console.log('📈 Estado actual:')
    console.log('   • 0 usuarios')
    console.log('   • 0 profesionales')
    console.log('   • 0 solicitudes')
    console.log(`   • ${categoriesCount} categorías (mantenidas)`)
    console.log('')
    console.log('🚀 La base de datos está lista para recibir usuarios reales!')
    
  } catch (error) {
    console.error('❌ Error limpiando la base de datos:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar solo si se llama directamente
if (require.main === module) {
  cleanDatabase()
    .catch((error) => {
      console.error('Error:', error)
      process.exit(1)
    })
}

module.exports = { cleanDatabase }
