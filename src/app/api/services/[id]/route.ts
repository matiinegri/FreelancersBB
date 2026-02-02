import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: {
        id: params.id
      },
      include: {
        category: {
          select: {
            name: true
          }
        },
        client: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    })

    if (!serviceRequest) {
      return NextResponse.json(
        { error: 'Solicitud de servicio no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json(serviceRequest)

  } catch (error) {
    console.error('Error fetching service request:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// Cancelar/eliminar una solicitud de servicio
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { userId, resolvedViaPage } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'Usuario no especificado' },
        { status: 400 }
      )
    }

    // Verificar que la solicitud existe
    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: params.id }
    })

    if (!serviceRequest) {
      return NextResponse.json(
        { error: 'Solicitud no encontrada' },
        { status: 404 }
      )
    }

    // Verificar que el usuario es el dueño de la solicitud
    if (serviceRequest.clientId !== userId) {
      return NextResponse.json(
        { error: 'No tienes permiso para cancelar esta solicitud' },
        { status: 403 }
      )
    }

    // Actualizar el estado a CANCELLED en lugar de eliminar
    const updatedRequest = await prisma.serviceRequest.update({
      where: { id: params.id },
      data: {
        status: 'CANCELLED',
        completedAt: new Date()
      }
    })

    // Log si el usuario resolvió su problema via la página
    if (resolvedViaPage !== undefined) {
      console.log(`Service Request ${params.id} cancelled - Resolved via page: ${resolvedViaPage}`)
    }

    return NextResponse.json({
      message: 'Solicitud cancelada exitosamente',
      request: updatedRequest
    })

  } catch (error) {
    console.error('Error cancelling service request:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// Actualizar estado de una solicitud
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { userId, status } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'Usuario no especificado' },
        { status: 400 }
      )
    }

    // Verificar que la solicitud existe
    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: params.id }
    })

    if (!serviceRequest) {
      return NextResponse.json(
        { error: 'Solicitud no encontrada' },
        { status: 404 }
      )
    }

    // Verificar que el usuario es el dueño de la solicitud
    if (serviceRequest.clientId !== userId) {
      return NextResponse.json(
        { error: 'No tienes permiso para modificar esta solicitud' },
        { status: 403 }
      )
    }

    // Actualizar el estado
    const updatedRequest = await prisma.serviceRequest.update({
      where: { id: params.id },
      data: {
        status: status,
        ...(status === 'COMPLETED' || status === 'CANCELLED' ? { completedAt: new Date() } : {})
      }
    })

    return NextResponse.json(updatedRequest)

  } catch (error) {
    console.error('Error updating service request:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
