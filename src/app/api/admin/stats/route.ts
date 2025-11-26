import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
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
        const [totalUsers, totalProfessionals, pendingProfessionals, revenueResult] = await Promise.all([
            prisma.user.count(),
            prisma.professional.count(),
            prisma.professional.count({ where: { verified: false } }),
            prisma.payment.aggregate({
                _sum: {
                    amount: true
                },
                where: {
                    status: 'APPROVED'
                }
            })
        ])

        return NextResponse.json({
            totalUsers,
            totalProfessionals,
            pendingProfessionals,
            totalRevenue: revenueResult._sum.amount || 0
        })

    } catch (error) {
        console.error('Error fetching admin stats:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
