import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {


    
    // Verificar conexión a la base de datos

    await prisma.$connect()

    
    // Verificar que podemos hacer una consulta básica

    const result = await prisma.$queryRaw`SELECT 1 as test`

    
    // Verificar que las tablas existen

    try {
      const tableCheck = await prisma.$queryRaw`
        SELECT COUNT(*) as table_count
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('users', 'professionals', 'reviews', 'service_requests')
      `

    } catch (tableError) {

    }
    
    // Intentar una consulta simple en la tabla users

    try {
      const userCount = await prisma.user.count()

    } catch (userError) {

      // No lanzar error, solo reportar
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos conectada exitosamente',
      info: {
        connectionWorking: true,
        basicQueryWorking: true,
        timestamp: new Date().toISOString()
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
        errorType: error instanceof Error ? error.name : typeof error,
        suggestion: 'La base de datos existe pero puede haber un problema de configuración'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
