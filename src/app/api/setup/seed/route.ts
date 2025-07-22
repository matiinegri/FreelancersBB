import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST() {
  try {
    console.log('=== SEED API START ===')
    
    // Test 1: Verificar conexión básica
    console.log('Test 1: Connecting to database...')
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    // Test 2: Verificar que podemos hacer una consulta simple
    console.log('Test 2: Testing basic query...')
    const userCount = await prisma.user.count()
    console.log('✅ Current user count:', userCount)

    // Test 3: Intentar limpiar solo users (lo más simple)
    console.log('Test 3: Clearing users table...')
    const deleteResult = await prisma.user.deleteMany({})
    console.log('✅ Deleted users:', deleteResult.count)

    // Test 4: Crear un solo usuario sin ID manual
    console.log('Test 4: Creating single user...')
    const hashedPassword = await bcrypt.hash('123456', 10)
    console.log('✅ Password hashed')

    const testUser = await prisma.user.create({
      data: {
        email: 'test@test.com',
        password: hashedPassword,
        name: 'Test User',
        phone: '+54 291 123-4567',
        role: 'CLIENT',
        verified: true,
      }
    })
    console.log('✅ Test user created:', testUser.id)

    console.log('=== SEED API SUCCESS ===')

    return NextResponse.json({ 
      success: true, 
      message: 'Test de seed completado exitosamente',
      data: {
        userId: testUser.id,
        userCount: 1
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    // Intentar obtener más información sobre el error
    if (error && typeof error === 'object' && 'code' in error) {
      console.error('Error code:', (error as any).code)
    }
    
    return NextResponse.json(
      { 
        error: 'Error en test de seed',
        details: error instanceof Error ? error.message : String(error),
        type: error instanceof Error ? error.constructor.name : typeof error
      },
      { status: 500 }
    )
  } finally {
    try {
      await prisma.$disconnect()
      console.log('Database disconnected')
    } catch (disconnectError) {
      console.error('Error disconnecting:', disconnectError)
    }
  }
}
