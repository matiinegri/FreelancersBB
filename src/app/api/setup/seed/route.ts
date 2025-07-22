import { NextResponse } from 'next/server'

export async function POST() {
  try {
    console.log('=== SEED API BASIC TEST ===')
    
    // Test 1: API básico funciona?
    console.log('Test 1: API endpoint is working')
    
    // Test 2: Podemos importar Prisma?
    console.log('Test 2: Importing Prisma...')
    const { prisma } = await import('@/lib/prisma')
    console.log('✅ Prisma imported successfully')

    // Test 3: Podemos conectar a la base de datos?
    console.log('Test 3: Connecting to database...')
    await prisma.$connect()
    console.log('✅ Database connected successfully')

    // Test 4: Podemos hacer una query básica?
    console.log('Test 4: Testing basic query...')
    const result = await prisma.$queryRaw`SELECT 1 as test`
    console.log('✅ Basic query result:', result)

    // Test 5: Podemos contar usuarios?
    console.log('Test 5: Counting users...')
    const userCount = await prisma.user.count()
    console.log('✅ Current user count:', userCount)

    console.log('=== ALL TESTS PASSED ===')

    return NextResponse.json({ 
      success: true, 
      message: 'Todos los tests básicos pasaron exitosamente',
      data: {
        tests: 5,
        userCount: userCount
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    let errorInfo = {
      message: 'Unknown error',
      type: 'unknown',
      stack: undefined as string | undefined
    }
    
    if (error instanceof Error) {
      errorInfo.message = error.message
      errorInfo.type = error.constructor.name
      errorInfo.stack = error.stack
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    
    // Intentar obtener más información sobre el error
    if (error && typeof error === 'object' && 'code' in error) {
      console.error('Error code:', (error as any).code)
      errorInfo.message += ` (Code: ${(error as any).code})`
    }
    
    return NextResponse.json(
      { 
        error: 'Error en test de seed',
        details: errorInfo.message,
        type: errorInfo.type,
        stack: errorInfo.stack
      },
      { status: 500 }
    )
  } finally {
    try {
      const { prisma } = await import('@/lib/prisma')
      await prisma.$disconnect()
      console.log('Database disconnected')
    } catch (disconnectError) {
      console.error('Error disconnecting:', disconnectError)
    }
  }
}
