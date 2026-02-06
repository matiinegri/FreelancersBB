import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener artículo por slug
export async function GET(
    request: Request,
    { params }: { params: { slug: string } }
) {
    try {
        const post = await prisma.blogPost.findUnique({
            where: { slug: params.slug }
        })

        if (!post || !post.published) {
            return NextResponse.json({ error: 'Artículo no encontrado' }, { status: 404 })
        }

        // Incrementar vistas
        await prisma.blogPost.update({
            where: { id: post.id },
            data: { views: { increment: 1 } }
        })

        // Obtener artículos relacionados (misma categoría)
        const relatedPosts = await prisma.blogPost.findMany({
            where: {
                published: true,
                category: post.category,
                id: { not: post.id }
            },
            take: 3,
            orderBy: { views: 'desc' },
            select: {
                slug: true,
                title: true,
                excerpt: true,
                coverImage: true
            }
        })

        return NextResponse.json({
            ...post,
            relatedPosts
        })
    } catch (error) {
        console.error('Error fetching blog post:', error)
        return NextResponse.json({ error: 'Error al cargar artículo' }, { status: 500 })
    }
}
