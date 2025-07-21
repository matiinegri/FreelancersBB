import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const serviceRequestSchema = z.object({
  title: z.string().min(10, 'El título debe tener al menos 10 caracteres'),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres'),
  category: z.string().optional(),
  location: z.string().optional(),
  budget: z.number().optional().nullable(),
  urgency: z.enum(['low', 'normal', 'high', 'urgent']),
  preferredContact: z.enum(['whatsapp', 'phone', 'email'])
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Obtener userId del header o body (simulando autenticación)
    const authHeader = request.headers.get('authorization')
    let userId = body.userId || localStorage?.getItem?.('userId') // Fallback para desarrollo
    
    // En producción, extraer userId del JWT token
    // const token = authHeader?.replace('Bearer ', '')
    // const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // userId = decoded.userId
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Usuario no autenticado' },
        { status: 401 }
      )
    }

    // Verificar que el usuario existe y es un cliente
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    if (user.role !== 'CLIENT') {
      return NextResponse.json(
        { error: 'Solo los clientes pueden solicitar servicios' },
        { status: 403 }
      )
    }
    
    // Validar datos del servicio
    const validatedData = serviceRequestSchema.parse(body)
    
    // Buscar categoría por nombre si se proporcionó, o usar la primera categoría disponible
    let categoryId: string
    if (validatedData.category) {
      const category = await prisma.category.findFirst({
        where: { 
          name: {
            contains: validatedData.category
          }
        }
      })
      categoryId = category?.id || (await prisma.category.findFirst())?.id || ''
    } else {
      // Usar la primera categoría disponible como default
      const defaultCategory = await prisma.category.findFirst()
      categoryId = defaultCategory?.id || ''
    }

    if (!categoryId) {
      return NextResponse.json(
        { error: 'No hay categorías disponibles en el sistema' },
        { status: 500 }
      )
    }

    // Convertir urgencia a uppercase para la base de datos
    const urgencyMap: {[key: string]: string} = {
      'low': 'LOW',
      'normal': 'NORMAL', 
      'high': 'HIGH',
      'urgent': 'URGENT'
    }

    const contactMap: {[key: string]: string} = {
      'whatsapp': 'WHATSAPP',
      'phone': 'PHONE',
      'email': 'EMAIL'
    }

    // Crear la solicitud de servicio
    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        clientId: user.id,
        title: validatedData.title,
        description: validatedData.description,
        categoryId: categoryId,
        location: validatedData.location || 'No especificada',
        budget: validatedData.budget,
        urgency: urgencyMap[validatedData.urgency],
        preferredContact: contactMap[validatedData.preferredContact],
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
    console.log(`✅ Nueva solicitud de servicio: ${validatedData.title} por ${user.name}`)

    return NextResponse.json({
      success: true,
      message: 'Solicitud de servicio creada exitosamente',
      data: {
        requestId: serviceRequest.id,
        title: serviceRequest.title,
        category: serviceRequest.category?.name || 'Sin categoría',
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
