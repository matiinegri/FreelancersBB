import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
    const userId = request.headers.get('x-user-id')
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // 'pending', 'verified', 'all'

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin role
    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user || user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    try {
        const where: any = {}
        if (status === 'pending') {
            where.verified = false
        } else if (status === 'verified') {
            where.verified = true
        }

        const professionals = await prisma.professional.findMany({
            where,
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json({ professionals })

    } catch (error) {
        console.error('Error fetching professionals:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    const userId = request.headers.get('x-user-id')

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin role
    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user || user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    try {
        const body = await request.json()
        const { professionalId, action } = body // action: 'approve' | 'reject'

        if (!professionalId || !action) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
        }

        if (action === 'approve') {
            console.log(`Approving professional ${professionalId}`)
            const updatedPro = await prisma.professional.update({
                where: { id: professionalId },
                data: {
                    verified: true,
                    verifiedAt: new Date()
                }
            })
            console.log('Professional updated:', updatedPro)

            // Here we could send an email notification
        } else if (action === 'reject') {
            // Just unverify or maybe delete? For now just ensure verified is false
            await prisma.professional.update({
                where: { id: professionalId },
                data: {
                    verified: false,
                    verifiedAt: null
                }
            })
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Error updating professional:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
