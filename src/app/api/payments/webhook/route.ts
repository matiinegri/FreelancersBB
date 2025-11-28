import { NextRequest, NextResponse } from 'next/server'
import MercadoPagoConfig, { Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! })

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { type, data } = body

        if (type === 'payment') {
            const payment = new Payment(client)
            const paymentInfo = await payment.get({ id: data.id })

            if (paymentInfo) {
                const internalPaymentId = paymentInfo.external_reference

                if (internalPaymentId) {
                    let newStatus = 'PENDING'
                    if (paymentInfo.status === 'approved') newStatus = 'APPROVED'
                    else if (paymentInfo.status === 'rejected' || paymentInfo.status === 'cancelled') newStatus = 'REJECTED'

                    await prisma.payment.update({
                        where: { id: internalPaymentId },
                        data: {
                            status: newStatus,
                            externalId: paymentInfo.id?.toString(),
                            updatedAt: new Date()
                        }
                    })

                    console.log(`Payment ${internalPaymentId} updated to ${newStatus}`)
                } else {
                    console.warn(`Payment ${data.id} has no external_reference`)
                }
            }
        }

        return NextResponse.json({ status: 'ok' })
    } catch (error) {
        console.error('Error processing webhook:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
