import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Starting database schema creation step by step...')
    
    await prisma.$connect()
    console.log('Database connected successfully')
    
    // 1. Crear tabla users
    console.log('Creating users table...')
    await prisma.$executeRawUnsafe(`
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
        CONSTRAINT "users_pkey" PRIMARY KEY ("id")
      );
    `)
    console.log('✅ Users table created')

    // Agregar la columna avatar si no existe
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar" TEXT;`)
    } catch (e) {
      console.log('Avatar column already exists or error adding it')
    }

    // Agregar constraint de email único si no existe
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE ("email");`)
    } catch (e) {
      console.log('Email unique constraint already exists')
    }

    // 2. Crear tabla professionals
    console.log('Creating professionals table...')
    await prisma.$executeRawUnsafe(`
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
        CONSTRAINT "professionals_pkey" PRIMARY KEY ("id")
      );
    `)
    console.log('✅ Professionals table created')

    // Agregar constraint de userId único si no existe
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "professionals" ADD CONSTRAINT "professionals_userId_key" UNIQUE ("userId");`)
    } catch (e) {
      console.log('Professional userId unique constraint already exists')
    }

    // 3. Crear tabla reviews
    console.log('Creating reviews table...')
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "reviews" (
        "id" TEXT NOT NULL,
        "contractId" TEXT NOT NULL,
        "reviewerId" TEXT NOT NULL,
        "professionalId" TEXT NOT NULL,
        "rating" INTEGER NOT NULL,
        "comment" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
      );
    `)
    console.log('✅ Reviews table created')

    // 4. Crear tabla categories
    console.log('Creating categories table...')
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "categories" (
        "id" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "description" TEXT,
        "icon" TEXT,
        "active" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
      );
    `)
    console.log('✅ Categories table created')

    // Agregar constraint de name único si no existe
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "categories" ADD CONSTRAINT "categories_name_key" UNIQUE ("name");`)
    } catch (e) {
      console.log('Categories name unique constraint already exists')
    }

    // 5. Crear tabla service_requests
    console.log('Creating service_requests table...')
    await prisma.$executeRawUnsafe(`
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
        "completedAt" TIMESTAMP(3),
        CONSTRAINT "service_requests_pkey" PRIMARY KEY ("id")
      );
    `)
    console.log('✅ Service requests table created')

    // Agregar la columna completedAt si no existe
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE "service_requests" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);`)
    } catch (e) {
      console.log('CompletedAt column already exists or error adding it')
    }

    // 6. Crear tabla para relación many-to-many entre categories y professionals
    console.log('Creating CategoryToProfessional relation table...')
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "_CategoryToProfessional" (
        "A" TEXT NOT NULL,
        "B" TEXT NOT NULL
      );
    `)
    console.log('✅ CategoryToProfessional relation table created')

    // Agregar índices únicos para la relación many-to-many
    try {
      await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "_CategoryToProfessional_AB_unique" ON "_CategoryToProfessional"("A", "B");`)
      await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "_CategoryToProfessional_B_index" ON "_CategoryToProfessional"("B");`)
    } catch (e) {
      console.log('CategoryToProfessional indexes already exist')
    }

    // 7. Agregar foreign keys de forma segura
    console.log('Adding foreign key constraints...')
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "professionals" 
        ADD CONSTRAINT "professionals_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('Professionals foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "reviews" 
        ADD CONSTRAINT "reviews_reviewerId_fkey" 
        FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('Reviews reviewerId foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "reviews" 
        ADD CONSTRAINT "reviews_professionalId_fkey" 
        FOREIGN KEY ("professionalId") REFERENCES "professionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('Reviews professionalId foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "service_requests" 
        ADD CONSTRAINT "service_requests_clientId_fkey" 
        FOREIGN KEY ("clientId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('Service requests clientId foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "service_requests" 
        ADD CONSTRAINT "service_requests_categoryId_fkey" 
        FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('Service requests categoryId foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "_CategoryToProfessional" 
        ADD CONSTRAINT "_CategoryToProfessional_A_fkey" 
        FOREIGN KEY ("A") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('CategoryToProfessional A foreign key already exists')
    }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "_CategoryToProfessional" 
        ADD CONSTRAINT "_CategoryToProfessional_B_fkey" 
        FOREIGN KEY ("B") REFERENCES "professionals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `)
    } catch (e) {
      console.log('CategoryToProfessional B foreign key already exists')
    }

    console.log('✅ All tables and constraints created successfully')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Esquema completo de base de datos creado exitosamente',
      tables: ['users', 'professionals', 'reviews', 'categories', 'service_requests', '_CategoryToProfessional']
    })
    
  } catch (error) {
    console.error('Schema creation error:', error)
    
    return NextResponse.json(
      { 
        error: 'Error creando esquema en la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
