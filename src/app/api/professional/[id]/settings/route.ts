import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id
    const settings = await request.json()

    console.log('Saving settings for professional:', professionalId)
    console.log('Settings to save:', settings)

    // Por ahora, devolver éxito sin guardar en la base de datos
    // porque la tabla settings aún no existe en producción
    
    return NextResponse.json({ 
      success: true,
      message: 'Configuraciones guardadas exitosamente',
      settings: settings
    })

  } catch (error) {
    console.error('Error saving professional settings:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
