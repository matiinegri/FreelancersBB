import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('=== SEED API START ===')
    
    // Conectar a la base de datos
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    // Limpiar solo la tabla de usuarios primero
    console.log('Clearing users table...')
    const deletedUsers = await prisma.user.deleteMany()
    console.log('✅ Deleted users count:', deletedUsers.count)

    // Crear solo un usuario simple para probar
    console.log('Creating single test user...')
    
    const hashedPassword = await bcrypt.hash('123456', 10)
    console.log('✅ Password hashed successfully')
    
    const testUser = await prisma.user.create({
      data: {
        email: 'test@test.com',
        password: hashedPassword,
        name: 'Usuario de Prueba',
        phone: '+54 291 123-4567',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('✅ Test user created:', testUser.email, 'ID:', testUser.id)

    console.log('=== SEED COMPLETED SUCCESSFULLY ===')

    return NextResponse.json({ 
      success: true, 
      message: 'Usuario de prueba creado exitosamente',
      data: {
        userId: testUser.id,
        email: testUser.email,
        message: 'Puedes hacer login con: test@test.com / 123456'
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    // Log más detalles del error
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    // Si es un error de Prisma, intentar obtener más detalles
    if (error && typeof error === 'object') {
      console.error('Error object keys:', Object.keys(error))
      if ('code' in error) {
        console.error('Prisma error code:', (error as any).code)
      }
      if ('meta' in error) {
        console.error('Prisma error meta:', (error as any).meta)
      }
    }
    
    return NextResponse.json(
      { 
        error: 'Error poblando la base de datos',
        details: error instanceof Error ? error.message : String(error),
        type: error instanceof Error ? error.constructor.name : typeof error
      },
      { status: 500 }
    )
  } finally {
    try {
      await prisma.$disconnect()
      console.log('Database disconnected')
    } catch (e) {
      console.error('Error disconnecting:', e)
    }
  }
}
