import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Starting database connection test...')
    console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)
    
    // Verificar conexión a la base de datos
    console.log('Attempting to connect to database...')
    await prisma.$connect()
    console.log('Database connection successful')
    
    // Verificar que podemos hacer una consulta básica
    console.log('Testing basic query...')
    const result = await prisma.$queryRaw`SELECT 1 as test`
    console.log('Basic query successful:', result)
    
    // Verificar que las tablas existen
    console.log('Checking if tables exist...')
    try {
      const tableCheck = await prisma.$queryRaw`
        SELECT COUNT(*) as table_count
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('users', 'professionals', 'reviews', 'service_requests')
      `
      console.log('Table check result:', tableCheck)
    } catch (tableError) {
      console.log('Table check failed, but continuing...', tableError)
    }
    
    // Intentar una consulta simple en la tabla users
    console.log('Testing users table...')
    try {
      const userCount = await prisma.user.count()
      console.log('Users table accessible, count:', userCount)
    } catch (userError) {
      console.log('Users table query failed:', userError)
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
