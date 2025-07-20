import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const serviceRequestSchema = z.object({
  title: z.string().min(10, 'El título debe tener al menos 10 caracteres'),
  description: z.string().min(50, 'La descripción debe tener al menos 50 caracteres'),
  categoryId: z.string().min(1, 'Debe seleccionar una categoría'),
  location: z.string().min(1, 'La ubicación es requerida'),
  budget: z.string().optional(),
  urgency: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']),
  preferredContact: z.enum(['WHATSAPP', 'PHONE', 'EMAIL']),
  clientName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  clientEmail: z.string().email('Email inválido'),
  clientPhone: z.string().min(10, 'El teléfono debe tener al menos 10 dígitos')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar datos
    const validatedData = serviceRequestSchema.parse(body)
    
    // Verificar que la categoría existe
    const category = await prisma.category.findUnique({
      where: { id: validatedData.categoryId }
    })
    
    if (!category) {
      return NextResponse.json(
        { error: 'La categoría seleccionada no es válida' },
        { status: 400 }
      )
    }

    // Buscar o crear el cliente
    let client = await prisma.user.findUnique({
      where: { email: validatedData.clientEmail }
    })

    if (!client) {
      // Crear nuevo usuario cliente
      client = await prisma.user.create({
        data: {
          name: validatedData.clientName,
          email: validatedData.clientEmail,
          phone: validatedData.clientPhone,
          role: 'CLIENT'
        }
      })
    }

    // Crear la solicitud de servicio
    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        clientId: client.id,
        title: validatedData.title,
        description: validatedData.description,
        categoryId: validatedData.categoryId,
        location: validatedData.location,
        budget: validatedData.budget ? parseFloat(validatedData.budget) : null,
        urgency: validatedData.urgency,
        preferredContact: validatedData.preferredContact,
        status: 'OPEN'
      },
      include: {
        category: true,
        client: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    })

    // Log para seguimiento
    console.log(`✅ Nueva solicitud de servicio: ${validatedData.title} por ${validatedData.clientName}`)

    // En producción aquí se enviarían notificaciones a profesionales de la categoría
    // TODO: Implementar notificaciones WhatsApp/Email

    return NextResponse.json({
      success: true,
      message: 'Solicitud de servicio creada exitosamente',
      data: {
        requestId: serviceRequest.id,
        title: serviceRequest.title,
        category: serviceRequest.category.name,
        urgency: serviceRequest.urgency,
        location: serviceRequest.location
      }
    })

  } catch (error) {
    console.error('❌ Error creando solicitud de servicio:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Datos inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const location = searchParams.get('location')
    const status = searchParams.get('status') || 'OPEN'
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50

    // Construir filtros
    const where: any = {
      status: status
    }

    if (category) {
      where.categoryId = category
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive'
      }
    }

    // Obtener solicitudes de servicio
    const serviceRequests = await prisma.serviceRequest.findMany({
      where,
      include: {
        category: true,
        client: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: Math.min(limit, 100) // Limitar máximo a 100 resultados
    })

    return NextResponse.json(serviceRequests)

  } catch (error) {
    console.error('Error fetching service requests:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
