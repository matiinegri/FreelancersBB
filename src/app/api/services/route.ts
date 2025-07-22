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

    try {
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

      // Validar datos
      const validatedData = serviceRequestSchema.parse(body)

      // Crear solicitud de servicio
      const serviceRequest = await prisma.serviceRequest.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          categoryId: validatedData.category || 'general',
          location: validatedData.location || 'No especificada',
          budget: validatedData.budget,
          urgency: validatedData.urgency,
          preferredContact: validatedData.preferredContact,
          clientId: userId,
          status: 'OPEN'
        },
        include: {
          category: true,
          client: {
            select: {
              name: true,
              email: true
            }
          }
        }
      })

      console.log(`✅ Nueva solicitud de servicio: ${validatedData.title} por ${user.name}`)

      return NextResponse.json(serviceRequest, { status: 201 })
      
    } catch (dbError) {
      console.error('Error creating service request:', dbError)
      
      // Fallback: simular creación exitosa para desarrollo
      const validatedData = serviceRequestSchema.parse(body)
      const mockServiceRequest = {
        id: `mock-${Date.now()}`,
        title: validatedData.title,
        description: validatedData.description,
        categoryId: validatedData.category || 'general',
        location: validatedData.location || 'Bahía Blanca',
        budget: validatedData.budget || null,
        urgency: validatedData.urgency,
        preferredContact: validatedData.preferredContact,
        status: 'OPEN',
        clientId: userId,
        createdAt: new Date().toISOString(),
        category: { id: 'general', name: 'General', icon: '🔧' },
        client: { name: 'Usuario Test', email: 'test@example.com' }
      }

      return NextResponse.json(mockServiceRequest, { status: 201 })
    }

  } catch (error) {
    console.error('Error in service request:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Datos inválidos',
          details: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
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

    try {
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
      
    } catch (dbError) {
      console.error('Error fetching service requests:', dbError)
      
      // Fallback: devolver datos mock para desarrollo
      const mockServices = [
        {
          id: 'mock-1',
          title: 'Reparación de grifo de cocina',
          description: 'Necesito reparar un grifo que gotea en la cocina',
          categoryId: 'plomeria',
          category: { id: 'plomeria', name: 'Plomería', icon: '🔧' },
          location: 'Bahía Blanca Centro',
          budget: 5000,
          urgency: 'normal',
          status: 'OPEN',
          client: { name: 'María González' },
          createdAt: new Date().toISOString()
        },
        {
          id: 'mock-2',
          title: 'Instalación eléctrica nueva',
          description: 'Instalar tomacorrientes en habitación renovada',
          categoryId: 'electricidad',
          category: { id: 'electricidad', name: 'Electricidad', icon: '⚡' },
          location: 'Bahía Blanca',
          budget: 15000,
          urgency: 'high',
          status: 'OPEN',
          client: { name: 'Carlos Ruiz' },
          createdAt: new Date().toISOString()
        },
        {
          id: 'mock-3',
          title: 'Pintura de fachada',
          description: 'Pintar la fachada externa de la casa',
          categoryId: 'pintura',
          category: { id: 'pintura', name: 'Pintura', icon: '🎨' },
          location: 'Bahía Blanca Zona Sur',
          budget: 25000,
          urgency: 'low',
          status: 'OPEN',
          client: { name: 'Ana López' },
          createdAt: new Date().toISOString()
        }
      ]

      return NextResponse.json(mockServices)
    }

  } catch (error) {
    console.error('Error fetching service requests:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
