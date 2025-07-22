import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Starting database schema update...')
    
    await prisma.$connect()
    console.log('Database connected successfully')
    
    // Primero, intentar agregar la columna avatar si no existe
    try {
      console.log('Adding missing avatar column...')
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar" TEXT;
      `)
      console.log('✅ Avatar column added or already exists')
    } catch (error) {
      console.log('Avatar column might already exist:', error)
    }
    
    // Crear todas las tablas del esquema completo
    const createTablesSQL = `
      -- Crear tabla users con todas las columnas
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
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "users_email_key" UNIQUE ("email")
      );

      -- Crear tabla professionals
      CREATE TABLE IF NOT EXISTS "professionals" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "description" TEXT,
        "experience" INTEGER,
        "location" TEXT,
        "hourlyRate" DOUBLE PRECISION,
        "availability" BOOLEAN NOT NULL DEFAULT true,
        "verified" BOOLEAN NOT NULL DEFAULT false,
        "verifiedAt" TIMESTAMP(3),
        "totalJobs" INTEGER NOT NULL DEFAULT 0,
        "rating" DOUBLE PRECISION,
        "reviewCount" INTEGER NOT NULL DEFAULT 0,
        "isPremium" BOOLEAN NOT NULL DEFAULT false,
        "premiumUntil" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "professionals_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "professionals_userId_key" UNIQUE ("userId")
      );

      -- Crear tabla reviews
      CREATE TABLE IF NOT EXISTS "reviews" (
        "id" TEXT NOT NULL,
        "contractId" TEXT NOT NULL,
        "reviewerId" TEXT NOT NULL,
        "professionalId" TEXT NOT NULL,
        "rating" INTEGER NOT NULL,
        "comment" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "reviews_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "reviews_contractId_key" UNIQUE ("contractId")
      );

      -- Crear tabla service_requests
      CREATE TABLE IF NOT EXISTS "service_requests" (
        "id" TEXT NOT NULL,
        "clientId" TEXT NOT NULL,
        "title" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "categoryId" TEXT NOT NULL,
        "location" TEXT NOT NULL,
        "budget" DOUBLE PRECISION,
        "urgency" TEXT NOT NULL DEFAULT 'NORMAL',
        "status" TEXT NOT NULL DEFAULT 'OPEN',
        "professionalId" TEXT,
        "preferredContact" TEXT NOT NULL DEFAULT 'WHATSAPP',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "service_requests_pkey" PRIMARY KEY ("id")
      );

      -- Agregar foreign keys
      ALTER TABLE "professionals" 
      ADD CONSTRAINT "professionals_userId_fkey" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "reviews" 
      ADD CONSTRAINT "reviews_reviewerId_fkey" 
      FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

      ALTER TABLE "reviews" 
      ADD CONSTRAINT "reviews_professionalId_fkey" 
      FOREIGN KEY ("professionalId") REFERENCES "professionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

      ALTER TABLE "service_requests" 
      ADD CONSTRAINT "service_requests_clientId_fkey" 
      FOREIGN KEY ("clientId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    `
    
    // Ejecutar el SQL de creación de tablas
    await prisma.$executeRawUnsafe(createTablesSQL)
    
    console.log('All tables created successfully')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Esquema completo de base de datos creado exitosamente'
    })
    
  } catch (error) {
    console.error('Full schema creation error:', error)
    
    // Si hay error, intentar al menos crear la tabla users básica
    try {
      await prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS "users" (
          "id" TEXT NOT NULL,
          "email" TEXT NOT NULL,
          "password" TEXT,
          "name" TEXT,
          "phone" TEXT,
          "role" TEXT NOT NULL DEFAULT 'CLIENT',
          "verified" BOOLEAN NOT NULL DEFAULT false,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "users_email_key" UNIQUE ("email")
        );
      `
      
      return NextResponse.json({ 
        success: true, 
        message: 'Tabla básica de usuarios creada (esquema parcial)',
        warning: 'No se pudieron crear todas las tablas'
      })
    } catch (fallbackError) {
      return NextResponse.json(
        { 
          error: 'Error creando esquema en la base de datos',
          details: error instanceof Error ? error.message : 'Unknown error',
          fallbackError: fallbackError instanceof Error ? fallbackError.message : 'Unknown fallback error'
        },
        { status: 500 }
      )
    }
  } finally {
    await prisma.$disconnect()
  }
}
