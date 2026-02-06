'use client'
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { ArrowLeft, Calendar, Eye, User, Share2, BookOpen } from 'lucide-react'

interface BlogPost {
    id: string
    slug: string
    title: string
    excerpt: string
    content: string
    coverImage: string | null
    category: string
    authorName: string
    views: number
    createdAt: string
    relatedPosts: {
        slug: string
        title: string
        excerpt: string
        coverImage: string | null
    }[]
}

const categoryLabels: Record<string, string> = {
    consejos: '💡 Consejos',
    guias: '📚 Guías',
    noticias: '📰 Noticias'
}

export default function BlogPostPage() {
    const params = useParams()
    const [post, setPost] = useState<BlogPost | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const res = await fetch(`/api/blog/${params.slug}`)
                if (!res.ok) throw new Error('Not found')
                const data = await res.json()
                setPost(data)
            } catch {
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        if (params.slug) {
            fetchPost()
        }
    }, [params.slug])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const handleShare = async () => {
        if (navigator.share && post) {
            try {
                await navigator.share({
                    title: post.title,
                    text: post.excerpt,
                    url: window.location.href
                })
            } catch {
                navigator.clipboard.writeText(window.location.href)
            }
        } else {
            navigator.clipboard.writeText(window.location.href)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
                <Header />
                <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
                    <div className="h-8 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-4" />
                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-8" />
                    <div className="h-64 bg-gray-200 dark:bg-slate-700 rounded-xl mb-8" />
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full" />
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    if (error || !post) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
                <Header />
                <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                    <BookOpen className="mx-auto text-gray-400 mb-4" size={64} />
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Artículo no encontrado
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">
                        El artículo que buscas no existe o fue eliminado.
                    </p>
                    <Link
                        href="/blog"
                        className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Volver al blog
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Header />

            {/* Back button */}
            <div className="max-w-4xl mx-auto px-4 pt-8">
                <Link
                    href="/blog"
                    className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Volver al blog
                </Link>
            </div>

            {/* Article */}
            <article className="max-w-4xl mx-auto px-4 py-8">
                {/* Category */}
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 mb-4">
                    {categoryLabels[post.category] || post.category}
                </span>

                {/* Title */}
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                    {post.title}
                </h1>

                {/* Meta */}
                <div className="flex flex-wrap items-center gap-4 text-gray-600 dark:text-gray-400 mb-8">
                    <div className="flex items-center">
                        <User size={16} className="mr-2" />
                        {post.authorName}
                    </div>
                    <div className="flex items-center">
                        <Calendar size={16} className="mr-2" />
                        {formatDate(post.createdAt)}
                    </div>
                    <div className="flex items-center">
                        <Eye size={16} className="mr-2" />
                        {post.views} vistas
                    </div>
                    <button
                        onClick={handleShare}
                        className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        <Share2 size={16} className="mr-2" />
                        Compartir
                    </button>
                </div>

                {/* Cover Image */}
                {post.coverImage && (
                    <div className="rounded-xl overflow-hidden mb-8">
                        <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-auto object-cover"
                        />
                    </div>
                )}

                {/* Content */}
                <div
                    className="prose prose-lg dark:prose-invert max-w-none mb-12"
                    style={{
                        color: 'var(--text-primary)'
                    }}
                >
                    {/* Render paragraphs */}
                    {post.content.split('\n\n').map((paragraph, index) => (
                        <p key={index} className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                            {paragraph}
                        </p>
                    ))}
                </div>

                {/* Related Posts */}
                {post.relatedPosts && post.relatedPosts.length > 0 && (
                    <div className="border-t border-gray-200 dark:border-slate-700 pt-8">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                            Artículos relacionados
                        </h3>
                        <div className="grid md:grid-cols-3 gap-6">
                            {post.relatedPosts.map(related => (
                                <Link
                                    key={related.slug}
                                    href={`/blog/${related.slug}`}
                                    className="group bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow hover:shadow-md transition-shadow"
                                >
                                    <div className="h-32 bg-gradient-to-br from-blue-500 to-indigo-600">
                                        {related.coverImage && (
                                            <img
                                                src={related.coverImage}
                                                alt={related.title}
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                            {related.title}
                                        </h4>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </article>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-16">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-gray-400">
                        &copy; 2025 FreelancersBB. Todos los derechos reservados.
                    </p>
                </div>
            </footer>
        </div>
    )
}
