
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const emailsToDelete = [
        'juan.plomero@email.com',         // Juan Carlos Fernández
        'roberto.electricista@email.com', // Roberto Silva
        'miguel.albanil@email.com',       // Miguel Ángel Gómez
        'fernando.gasista@email.com',     // Fernando Ruiz
        'pablo.pintor@email.com',         // Pablo Méndez
        'diego.carpintero@email.com',     // Diego Morales
        'lucas.jardinero@email.com',      // Lucas Herrera
        'andrea.limpieza@email.com',      // Andrea Castro
        // Clientes
        'maria.gonzalez@email.com',
        'carlos.rodriguez@email.com',
        'ana.martinez@email.com',
        'jorge.lopez@email.com',
        'sofia.perez@email.com'
    ]

    console.log(`🗑️ Deleting ${emailsToDelete.length} seeded users...`)

    // 1. Get user IDs
    const users = await prisma.user.findMany({
        where: { email: { in: emailsToDelete } },
        select: { id: true }
    })
    const userIds = users.map(u => u.id)
    console.log(`Found ${userIds.length} users to delete.`)

    if (userIds.length === 0) {
        console.log('No users found.')
        return
    }

    // 2. Delete related records manually (since some cascades might be missing)
    console.log('Cleaning up related records...')

    // Contracts
    await prisma.contract.deleteMany({
        where: { OR: [{ clientId: { in: userIds } }, { professionalId: { in: userIds } }] }
    })

    // Proposals
    await prisma.proposal.deleteMany({
        where: { professionalId: { in: userIds } }
    })

    // Reviews
    await prisma.review.deleteMany({
        where: { OR: [{ reviewerId: { in: userIds } }, { professionalId: { in: userIds } }] }
    })

    // ServiceRequests (this was the blocker)
    // First delete proposals related to requests made by these clients
    // (We already deleted proposals by these pros, but we need to delete any proposal on requests FROM these clients)
    const requests = await prisma.serviceRequest.findMany({
        where: { clientId: { in: userIds } },
        select: { id: true }
    })
    const requestIds = requests.map(r => r.id)
    if (requestIds.length > 0) {
        await prisma.proposal.deleteMany({ where: { requestId: { in: requestIds } } })
        await prisma.contract.deleteMany({ where: { requestId: { in: requestIds } } }) // Ensure contracts on these requests are gone
    }

    await prisma.serviceRequest.deleteMany({
        where: { OR: [{ clientId: { in: userIds } }, { professionalId: { in: userIds } }] }
    })

    // Chats & Messages
    await prisma.message.deleteMany({
        where: { senderId: { in: userIds } }
    })
    await prisma.chat.deleteMany({
        where: { OR: [{ clientId: { in: userIds } }, { professionalId: { in: userIds } }] }
    })

    // Payments & Notifications
    await prisma.payment.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.notification.deleteMany({ where: { userId: { in: userIds } } })

    // 3. Finally delete users
    const result = await prisma.user.deleteMany({
        where: {
            id: { in: userIds }
        }
    })

    console.log(`✅ Deleted ${result.count} users successfully.`)
}

main()
    .catch((e) => {
        console.error('❌ Error deleting users:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
