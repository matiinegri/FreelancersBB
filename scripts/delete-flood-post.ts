import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function deleteFloodPost() {
    const result = await prisma.blogPost.deleteMany({
        where: { slug: 'consejos-post-inundacion-instalaciones-hogar' }
    })
    console.log('Eliminado:', result)
    await prisma.$disconnect()
}

deleteFloodPost()
