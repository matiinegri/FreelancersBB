import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id
    const settings = await request.json()

    // Verificar si existe la configuración
    const existingSettings = await prisma.professionalSettings.findUnique({
      where: { professionalId }
    })

    let updatedSettings

    if (existingSettings) {
      updatedSettings = await prisma.professionalSettings.update({
        where: { professionalId },
        data: {
          emailNotifications: settings.emailNotifications,
          notificationEmail: settings.notificationEmail,
          autoReply: settings.autoReply,
          autoReplyMessage: settings.autoReplyMessage,
          profileVisibility: settings.profileVisibility,
          availabilityStatus: settings.availabilityStatus,
          // Mantener otros campos existentes si los hay
        }
      })
    } else {
      updatedSettings = await prisma.professionalSettings.create({
        data: {
          professionalId,
          emailNotifications: settings.emailNotifications,
          notificationEmail: settings.notificationEmail,
          autoReply: settings.autoReply,
          autoReplyMessage: settings.autoReplyMessage,
          profileVisibility: settings.profileVisibility,
          availabilityStatus: settings.availabilityStatus,
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Configuraciones guardadas exitosamente',
      settings: updatedSettings
    })

  } catch (error) {
    console.error('Error saving professional settings:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const professionalId = params.id

    const settings = await prisma.professionalSettings.findUnique({
      where: { professionalId }
    })

    if (!settings) {
      // Retornar valores por defecto si no existe configuración
      return NextResponse.json({
        emailNotifications: true,
        notificationEmail: '',
        autoReply: false,
        autoReplyMessage: '',
        profileVisibility: 'public',
        availabilityStatus: 'available'
      })
    }

    return NextResponse.json(settings)

  } catch (error) {
    console.error('Error fetching professional settings:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
