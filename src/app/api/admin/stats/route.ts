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

        // Fetch last 6 months revenue
        const sixMonthsAgo = new Date()
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

        const payments = await prisma.payment.findMany({
            where: {
                status: 'APPROVED',
                createdAt: { gte: sixMonthsAgo }
            },
            orderBy: { createdAt: 'asc' }
        })

        // Process payments for chart
        const monthlyRevenue = payments.reduce((acc: any[], payment) => {
            const month = payment.createdAt.toLocaleString('es-ES', { month: 'short' })
            const existing = acc.find(item => item.name === month)
            if (existing) {
                existing.value += payment.amount
            } else {
                acc.push({ name: month, value: payment.amount })
            }
            return acc
        }, [])

        // Fetch user growth (last 6 months)
        const users = await prisma.user.findMany({
            where: { createdAt: { gte: sixMonthsAgo } },
            orderBy: { createdAt: 'asc' },
            select: { createdAt: true, role: true }
        })

        const userGrowth = users.reduce((acc: any[], user) => {
            const month = user.createdAt.toLocaleString('es-ES', { month: 'short' })
            const existing = acc.find(item => item.name === month)
            if (existing) {
                if (user.role === 'PROFESSIONAL') existing.pros += 1
                else existing.users += 1
            } else {
                acc.push({
                    name: month,
                    users: user.role === 'CLIENT' ? 1 : 0,
                    pros: user.role === 'PROFESSIONAL' ? 1 : 0
                })
            }
            return acc
        }, [])

        return NextResponse.json({
            totalUsers,
            totalProfessionals,
            pendingProfessionals,
            totalRevenue: revenueResult._sum.amount || 0,
            monthlyRevenue,
            userGrowth
        })

    } catch (error) {
        console.error('Error fetching admin stats:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
