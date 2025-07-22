import { NextResponse } from 'next/server'

export async function POST() {
  try {
    console.log('=== SEED API - SKIP USER CREATION ===')
    
    // Por ahora, simplemente retornamos éxito sin crear usuarios
    // La base de datos debe estar configurada por los pasos anteriores
    // Los usuarios se crearán a través del registro normal de la aplicación
    
    console.log('✅ Seed completed - use normal registration')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Base de datos lista. Usa el registro normal para crear usuarios.',
      data: {
        note: 'Ve a /registro-profesional o /login para crear tu cuenta',
        ready: true
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    return NextResponse.json(
      { 
        error: 'Error en seed API',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}
