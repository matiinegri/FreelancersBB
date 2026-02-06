import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Lista de artículos publicados
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const limit = parseInt(searchParams.get('limit') || '10')
        const page = parseInt(searchParams.get('page') || '1')
        const skip = (page - 1) * limit

        const where = {
            published: true,
            ...(category && { category })
        }

        const [posts, total] = await Promise.all([
            prisma.blogPost.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    excerpt: true,
                    coverImage: true,
                    category: true,
                    authorName: true,
                    views: true,
                    createdAt: true
                }
            }),
            prisma.blogPost.count({ where })
        ])

        return NextResponse.json({
            posts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        })
    } catch (error) {
        console.error('Error fetching blog posts:', error)
        return NextResponse.json({ error: 'Error al cargar artículos' }, { status: 500 })
    }
}

// POST - Crear artículo (solo admin)
export async function POST(request: Request) {
    try {
        const userId = request.headers.get('x-user-id')

        if (!userId) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
        }

        // Verificar que es admin
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true }
        })

        if (user?.role !== 'ADMIN') {
            return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
        }

        const body = await request.json()
        const { title, excerpt, content, coverImage, category, published } = body

        // Generar slug desde el título
        const slug = title
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        const post = await prisma.blogPost.create({
            data: {
                slug,
                title,
                excerpt,
                content,
                coverImage,
                category: category || 'consejos',
                published: published || false
            }
        })

        return NextResponse.json(post)
    } catch (error) {
        console.error('Error creating blog post:', error)
        return NextResponse.json({ error: 'Error al crear artículo' }, { status: 500 })
    }
}
