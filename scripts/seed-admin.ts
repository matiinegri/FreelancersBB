import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    try {
        const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } })
        if (!admin) {
            console.log('No admin found. Please create an admin user first.')
            return
        }

        console.log('Seeding data...')

        // Create some payments for the last 6 months
        const months = [0, 1, 2, 3, 4, 5]
        for (const i of months) {
            const date = new Date()
            date.setMonth(date.getMonth() - i)

            // Random number of payments per month
            const count = Math.floor(Math.random() * 5) + 1

            for (let j = 0; j < count; j++) {
                await prisma.payment.create({
                    data: {
                        amount: Math.floor(Math.random() * 5000) + 1000,
                        status: 'APPROVED',
                        userId: admin.id, // Assign to admin for simplicity or fetch random user
                        description: `Pago de suscripción - Mes ${i}`,
                        createdAt: date,
                        updatedAt: date
                    }
                })
            }
        }

        // Create notifications
        const types = ['INFO', 'SUCCESS', 'WARNING', 'ERROR']
        for (let i = 0; i < 10; i++) {
            const type = types[Math.floor(Math.random() * types.length)]
            await prisma.notification.create({
                data: {
                    userId: admin.id,
                    title: `Notificación de prueba ${i + 1}`,
                    message: `Esta es una notificación generada automáticamente de tipo ${type}`,
                    type: type,
                    read: false
                }
            })
        }

        console.log('Seeding completed!')

    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
