import { NextRequest, NextResponse } from 'next/server'
import MercadoPagoConfig, { Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! })

export async function POST(request: NextRequest) {
    const body = await request.json()
    const { type, data } = body

    if (type === 'payment') {
        try {
            const payment = new Payment(client)
            const paymentInfo = await payment.get({ id: data.id })

            if (paymentInfo) {
                // Buscar el pago en nuestra base de datos por externalId (preferenceId) o metadata
                // Nota: MercadoPago devuelve el ID del pago, que es diferente al ID de la preferencia.
                // Lo ideal es guardar el ID de la preferencia en el pago y luego relacionarlo.
                // O buscar por el ID de la preferencia si lo guardamos como externalId.

                // En este caso, vamos a asumir que el externalId guardado es el ID de la preferencia
                // y que MercadoPago nos devuelve info que podemos vincular.
                // Sin embargo, la notificación de webhook nos da el ID del PAGO, no de la preferencia.
                // Así que necesitamos buscar el pago en nuestra DB que tenga este ID de pago O
                // actualizar el pago que tenga la preferencia asociada.

                // Estrategia simplificada:
                // Cuando creamos la preferencia, guardamos un registro Payment con status PENDING.
                // Pero no tenemos el ID del pago real hasta que se hace.
                // MercadoPago permite pasar 'external_reference' en la preferencia.
                // Deberíamos haber usado eso para pasar el ID de nuestro registro Payment.

                const internalPaymentId = paymentInfo.external_reference

                if (internalPaymentId) {
                    await prisma.payment.update({
                        where: { id: internalPaymentId },
                        data: {
                            status: paymentInfo.status === 'approved' ? 'APPROVED' : 'REJECTED',
                            externalId: paymentInfo.id.toString(), // Guardamos el ID real del pago de MP
                            updatedAt: new Date()
                        }
                    })

                    console.log(`Payment ${internalPaymentId} updated to ${paymentInfo.status}`)
                }
            }
        } catch (error) {
            console.error('Error processing webhook:', error)
            return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
        }
    }

    return NextResponse.json({ status: 'ok' })
}
