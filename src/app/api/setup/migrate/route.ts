import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Starting database connection test...')
    console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)
    console.log('DATABASE_URL starts with:', process.env.DATABASE_URL?.substring(0, 20))
    
    // Verificar conexión a la base de datos
    console.log('Attempting to connect to database...')
    await prisma.$connect()
    console.log('Database connection successful')
    
    // Verificar que las tablas existan ejecutando una consulta simple
    console.log('Testing database query...')
    const users = await prisma.user.findMany({ take: 1 })
    console.log('Database query successful, found users:', users.length)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos conectada y tablas disponibles',
      info: {
        hasUsers: users.length > 0,
        databaseUrl: !!process.env.DATABASE_URL
      }
    })
  } catch (error) {
    console.error('Database migration error:', error)
    
    // Log más detalles del error
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    return NextResponse.json(
      { 
        error: 'Error conectando a la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error',
        errorType: error instanceof Error ? error.name : typeof error
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
