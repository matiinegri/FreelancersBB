import { NextRequest, NextResponse } from 'next/server'
import MercadoPagoConfig, { Preference } from 'mercadopago'
import { prisma } from '@/lib/prisma'

// Initialize MercadoPago
const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });

export async function POST(request: NextRequest) {
    const userId = request.headers.get('x-user-id')

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!process.env.MP_ACCESS_TOKEN) {
        console.error('MP_ACCESS_TOKEN is not set')
        return NextResponse.json({ error: 'Payment configuration error' }, { status: 500 })
    }

    try {
        const body = await request.json()
        const { title, price, quantity = 1 } = body

        // 1. Create Payment record first
        const payment = await prisma.payment.create({
            data: {
                amount: Number(price),
                userId: userId,
                description: title,
                status: 'PENDING'
            }
        })

        const preference = new Preference(client);

        // 2. Create Preference with external_reference = payment.id
        const result = await preference.create({
            body: {
                items: [
                    {
                        id: 'premium_plan',
                        title: title,
                        quantity: quantity,
                        unit_price: Number(price),
                        currency_id: 'ARS',
                    },
                ],
                back_urls: {
                    success: `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/dashboard?payment=success`,
                    failure: `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/dashboard?payment=failure`,
                    pending: `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/dashboard?payment=pending`,
                },
                auto_return: 'approved',
                external_reference: payment.id, // Link to our internal payment ID
            }
        })

        // 3. Update Payment with externalId (Preference ID)
        await prisma.payment.update({
            where: { id: payment.id },
            data: { externalId: result.id }
        })

        return NextResponse.json({ id: result.id, init_point: result.init_point })

    } catch (error) {
        console.error('Error creating payment preference:', error)
        return NextResponse.json({ error: 'Error creating payment' }, { status: 500 })
    }
}
