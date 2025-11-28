import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🧹 Starting database cleanup for production...')

    try {
        // 1. Delete all messages
        await prisma.message.deleteMany({})
        console.log('✅ Messages deleted')

        // 2. Delete all chats
        await prisma.chat.deleteMany({})
        console.log('✅ Chats deleted')

        // 3. Delete all reviews
        await prisma.review.deleteMany({})
        console.log('✅ Reviews deleted')

        // 4. Delete all contracts/proposals/requests
        await prisma.contract.deleteMany({})
        await prisma.proposal.deleteMany({})
        await prisma.serviceRequest.deleteMany({})
        console.log('✅ Service requests & contracts deleted')

        // 5. Delete all notifications
        await prisma.notification.deleteMany({})
        console.log('✅ Notifications deleted')

        // 6. Delete all payments
        await prisma.payment.deleteMany({})
        console.log('✅ Payments deleted')

        // 7. Delete all professionals (except maybe a specific admin one if needed, but usually we want a clean slate)
        await prisma.professional.deleteMany({})
        console.log('✅ Professionals deleted')

        // 8. Delete all users EXCEPT ADMINS
        const deletedUsers = await prisma.user.deleteMany({
            where: {
                role: {
                    not: 'ADMIN'
                }
            }
        })
        console.log(`✅ ${deletedUsers.count} Users deleted (Admins preserved)`)

        console.log('✨ Database cleanup completed successfully!')
        console.log('🚀 Ready for launch!')

    } catch (error) {
        console.error('❌ Error cleaning database:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

main()
