import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const hashedPassword = await bcryptjs.hash('Darregueira987', 10)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@freelancersbb.com' },
        update: { password: hashedPassword },
        create: {
            email: 'admin@freelancersbb.com',
            password: hashedPassword,
            name: 'Administrador FreelancersBB',
            role: 'ADMIN',
            verified: true
        }
    })

    console.log('✅ Admin password updated!')
    console.log('   Email: admin@freelancersbb.com')
    console.log('   Password: Darregueira987')
}

main()
    .catch((e) => {
        console.error('❌ Error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
