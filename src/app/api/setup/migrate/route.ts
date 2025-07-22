import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    // Verificar conexión a la base de datos
    await prisma.$connect()
    
    // Verificar que las tablas existan ejecutando una consulta simple
    const users = await prisma.user.findMany({ take: 1 })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos conectada y tablas disponibles' 
    })
  } catch (error) {
    console.error('Database migration error:', error)
    return NextResponse.json(
      { 
        error: 'Error conectando a la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
