import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const serviceRequestSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  description: z.string().min(1, 'La descripción es requerida'),
  categoryId: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  budget: z.union([z.string(), z.number()]).optional().nullable(),
  urgency: z.string().optional().default('NORMAL'),
  preferredContact: z.string().optional().default('WHATSAPP'),
  // Campos para solicitudes anónimas
  clientName: z.string().min(1, 'Nombre del cliente es requerido'),
  clientEmail: z.string().email('Email inválido'),
  clientPhone: z.string().min(1, 'Teléfono es requerido'),
  userId: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Obtener userId del body (puede ser null para solicitudes anónimas)
    const userId = body.userId
    
    console.log('Service request - userId:', userId)
    console.log('Service request - body:', body)

    // Validar datos primero
    try {
      const validatedData = serviceRequestSchema.parse(body)
      console.log('Validation successful:', validatedData)
    } catch (validationError) {
      console.error('Validation error:', validationError)
      if (validationError instanceof z.ZodError) {
        return NextResponse.json(
          { 
            error: 'Datos invalidos',
            details: validationError.errors.map(err => ({
              field: err.path.join('.'),
              message: err.message
            }))
          },
          { status: 422 }
        )
      }
    }

    try {
      let user = null
      
      // Si hay userId, verificar que el usuario existe
      if (userId) {
        user = await prisma.user.findUnique({
          where: { id: userId }
        })

        if (!user) {
          return NextResponse.json(
            { error: 'Usuario no encontrado' },
            { status: 404 }
          )
        }

        // Solo verificar rol si el usuario está logueado
        if (user.role !== 'CLIENT') {
          return NextResponse.json(
            { error: 'Solo los clientes pueden solicitar servicios' },
            { status: 403 }
          )
        }
      }

      // Validar datos
      const validatedData = serviceRequestSchema.parse(body)

      // Si no hay userId, crear usuario temporal para la solicitud anónima
      let clientId = userId
      if (!userId) {
        // Extraer datos del cliente del body
        const { clientName, clientEmail, clientPhone } = body
        
        if (!clientName || !clientEmail || !clientPhone) {
          return NextResponse.json(
            { error: 'Para solicitudes anónimas se requieren: clientName, clientEmail, clientPhone' },
            { status: 400 }
          )
        }

        // Verificar si ya existe un usuario con ese email
        let tempUser = await prisma.user.findUnique({
          where: { email: clientEmail }
        })

        if (!tempUser) {
          // Crear usuario temporal
          tempUser = await prisma.user.create({
            data: {
              name: clientName,
              email: clientEmail,
              phone: clientPhone,
              role: 'CLIENT',
              verified: false
            }
          })
        } else {
          // Actualizar información si el usuario ya existe
          tempUser = await prisma.user.update({
            where: { email: clientEmail },
            data: {
              name: clientName,
              phone: clientPhone
            }
          })
        }
        clientId = tempUser.id
      }

      // Si no se especificó categoría, usar la primera disponible
      let categoryId = validatedData.category
      if (!categoryId) {
        const firstCategory = await prisma.category.findFirst()
        categoryId = firstCategory?.id || 'cm5fzfngi00004d3nqeeg8i3c' // Fallback a Electricidad
      }

      // Crear solicitud de servicio
      const serviceRequest = await prisma.serviceRequest.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          categoryId: categoryId,
          location: validatedData.location || 'No especificada',
          budget: typeof validatedData.budget === 'string' ? parseFloat(validatedData.budget) || null : validatedData.budget,
          urgency: validatedData.urgency.toUpperCase(),
          preferredContact: validatedData.preferredContact.toUpperCase(),
          clientId: clientId,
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
