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
