import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    try {
        const userCount = await prisma.user.count()
        const proCount = await prisma.professional.count()
        const notificationCount = await prisma.notification.count()
        const paymentCount = await prisma.payment.count()

        console.log('--- Database Content ---')
        console.log(`Users: ${userCount}`)
        console.log(`Professionals: ${proCount}`)
        console.log(`Notifications: ${notificationCount}`)
        console.log(`Payments: ${paymentCount}`)

        const users = await prisma.user.findMany({ take: 5 })
        console.log('--- First 5 Users ---')
        console.log(users)

    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
