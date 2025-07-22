import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Starting database connection and schema sync...')
    console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)
    
    // Conectar a la base de datos
    await prisma.$connect()
    console.log('Database connection successful')
    
    // En lugar de prisma db push, vamos a intentar crear las tablas manualmente
    // Primero verificamos si las tablas ya existen
    try {
      const result = await prisma.$queryRaw`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('users', 'professionals', 'reviews')
      `
      console.log('Existing tables:', result)
    } catch (queryError) {
      console.log('Error querying tables (this might be normal):', queryError)
    }
    
    // Ejecutar el comando de migración usando $executeRaw
    console.log('Attempting to create schema...')
    
    // Intentar crear las tablas básicas si no existen
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "password" TEXT,
        "name" TEXT,
        "phone" TEXT,
        "avatar" TEXT,
        "role" TEXT NOT NULL DEFAULT 'CLIENT',
        "verified" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "users_pkey" PRIMARY KEY ("id")
      );
    `
    
    console.log('Basic tables created or verified')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Schema verificado y tablas básicas creadas',
      info: 'Database schema initialized'
    })
  } catch (error) {
    console.error('Database schema creation error:', error)
    
    return NextResponse.json(
      { 
        error: 'Error creando esquema en la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error',
        type: error instanceof Error ? error.constructor.name : typeof error
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
