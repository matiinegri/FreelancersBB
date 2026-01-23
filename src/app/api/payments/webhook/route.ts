import { NextRequest, NextResponse } from 'next/server'
import MercadoPagoConfig, { Payment } from 'mercadopago'
import { prisma } from '@/lib/prisma'

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! })

// Precio del premium en pesos (para identificar pagos de premium)
const PREMIUM_PRICE = 6000

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { type, data } = body

        console.log(`[Webhook] Received event type: ${type}`, data)

        // Manejar pagos normales y de suscripción
        if (type === 'payment' || type === 'subscription_preapproval' || type === 'subscription_authorized_payment') {
            const payment = new Payment(client)
            const paymentInfo = await payment.get({ id: data.id })

            if (paymentInfo) {
                console.log(`[Webhook] Payment info:`, {
                    id: paymentInfo.id,
                    status: paymentInfo.status,
                    amount: paymentInfo.transaction_amount,
                    payer_email: paymentInfo.payer?.email,
                    external_reference: paymentInfo.external_reference
                })

                const internalPaymentId = paymentInfo.external_reference

                if (internalPaymentId) {
                    let newStatus = 'PENDING'
                    if (paymentInfo.status === 'approved') newStatus = 'APPROVED'
                    else if (paymentInfo.status === 'rejected' || paymentInfo.status === 'cancelled') newStatus = 'REJECTED'

                    // Actualizar el registro de pago
                    const updatedPayment = await prisma.payment.update({
                        where: { id: internalPaymentId },
                        data: {
                            status: newStatus,
                            externalId: paymentInfo.id?.toString(),
                            updatedAt: new Date()
                        }
                    })

                    console.log(`[Webhook] Payment ${internalPaymentId} updated to ${newStatus}`)

                    // Si el pago fue aprobado y es un pago de premium, activar premium
                    if (newStatus === 'APPROVED' && paymentInfo.transaction_amount) {
                        const amount = Number(paymentInfo.transaction_amount)

                        // Verificar si es un pago de premium (por monto o descripción)
                        const isPremiumPayment = amount >= PREMIUM_PRICE ||
                            updatedPayment.description?.toLowerCase().includes('premium')

                        if (isPremiumPayment) {
                            // Calcular fecha de expiración (1 mes desde ahora)
                            const premiumUntil = new Date()
                            premiumUntil.setMonth(premiumUntil.getMonth() + 1)

                            // Buscar el profesional por userId y activar premium
                            const professional = await prisma.professional.findFirst({
                                where: { userId: updatedPayment.userId }
                            })

                            if (professional) {
                                await prisma.professional.update({
                                    where: { id: professional.id },
                                    data: {
                                        isPremium: true,
                                        premiumUntil: premiumUntil
                                    }
                                })
                                console.log(`[Webhook] ✅ Premium activated for professional ${professional.id} until ${premiumUntil}`)
                            } else {
                                console.warn(`[Webhook] ⚠️ No professional found for userId ${updatedPayment.userId}`)
                            }
                        }
                    }
                } else {
                    // Si no hay external_reference, intentar buscar por email del pagador
                    const payerEmail = paymentInfo.payer?.email

                    if (payerEmail && paymentInfo.status === 'approved') {
                        console.log(`[Webhook] No external_reference, trying to find user by email: ${payerEmail}`)

                        const user = await prisma.user.findUnique({
                            where: { email: payerEmail }
                        })

                        if (user) {
                            const professional = await prisma.professional.findFirst({
                                where: { userId: user.id }
                            })

                            if (professional) {
                                // Crear registro de pago
                                await prisma.payment.create({
                                    data: {
                                        amount: Number(paymentInfo.transaction_amount) || PREMIUM_PRICE,
                                        status: 'APPROVED',
                                        externalId: paymentInfo.id?.toString(),
                                        userId: user.id,
                                        description: 'Suscripción Premium (vía enlace externo)'
                                    }
                                })

                                // Activar premium
                                const premiumUntil = new Date()
                                premiumUntil.setMonth(premiumUntil.getMonth() + 1)

                                await prisma.professional.update({
                                    where: { id: professional.id },
                                    data: {
                                        isPremium: true,
                                        premiumUntil: premiumUntil
                                    }
                                })
                                console.log(`[Webhook] ✅ Premium activated for ${payerEmail} until ${premiumUntil}`)
                            }
                        } else {
                            console.warn(`[Webhook] No user found with email ${payerEmail}`)
                        }
                    } else {
                        console.warn(`[Webhook] Payment ${data.id} has no external_reference and no payer email`)
                    }
                }
            }
        }

        // Manejar cancelación de suscripción
        if (type === 'subscription_preapproval' && body.action === 'cancelled') {
            const payerEmail = body.data?.payer_email

            if (payerEmail) {
                const user = await prisma.user.findUnique({
                    where: { email: payerEmail }
                })

                if (user) {
                    await prisma.professional.updateMany({
                        where: { userId: user.id },
                        data: { isPremium: false }
                    })
                    console.log(`[Webhook] ❌ Premium cancelled for ${payerEmail}`)
                }
            }
        }

        return NextResponse.json({ status: 'ok' })
    } catch (error) {
        console.error('[Webhook] Error processing webhook:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
