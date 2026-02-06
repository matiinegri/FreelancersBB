'use client'
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { ArrowRight, Calendar, Eye, BookOpen } from 'lucide-react'

interface BlogPost {
    id: string
    slug: string
    title: string
    excerpt: string
    coverImage: string | null
    category: string
    authorName: string
    views: number
    createdAt: string
}

const categoryLabels: Record<string, string> = {
    consejos: '💡 Consejos',
    guias: '📚 Guías',
    noticias: '📰 Noticias'
}

const categoryColors: Record<string, string> = {
    consejos: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    guias: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    noticias: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
}

export default function BlogPage() {
    const [posts, setPosts] = useState<BlogPost[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState<string>('consejos')

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const url = `/api/blog?category=${selectedCategory}`
                const res = await fetch(url)
                const data = await res.json()
                setPosts(data.posts || [])
            } catch (error) {
                console.error('Error fetching posts:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchPosts()
    }, [selectedCategory])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Header />

            {/* Hero */}
            <section className="bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900 py-16">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <BookOpen className="mx-auto text-white/80 mb-4" size={48} />
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        Blog & Consejos
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                        Tips, guías y consejos para mantener tu hogar en perfectas condiciones
                    </p>
                </div>
            </section>

            {/* Filters */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex flex-wrap gap-3 justify-center mb-8">
                    <button
                        onClick={() => setSelectedCategory('consejos')}
                        className={`px-4 py-2 rounded-full font-medium transition-colors ${selectedCategory === 'consejos'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                            }`}
                    >
                        💡 Consejos
                    </button>
                    <button
                        onClick={() => setSelectedCategory('noticias')}
                        className={`px-4 py-2 rounded-full font-medium transition-colors ${selectedCategory === 'noticias'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                            }`}
                    >
                        📰 Noticias
                    </button>
                </div>

                {/* Posts Grid */}
                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-lg animate-pulse">
                                <div className="h-48 bg-gray-200 dark:bg-slate-700" />
                                <div className="p-6">
                                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/4 mb-4" />
                                    <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
                                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-4" />
                                    <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : posts.length === 0 ? (
                    <div className="text-center py-16">
                        <BookOpen className="mx-auto text-gray-400 mb-4" size={64} />
                        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            No hay artículos todavía
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400">
                            Pronto publicaremos contenido interesante para ti
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map(post => (
                            <Link
                                key={post.id}
                                href={`/blog/${post.slug}`}
                                className="group bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
                            >
                                {/* Cover Image */}
                                <div className="h-48 bg-gradient-to-br from-blue-500 to-indigo-600 relative overflow-hidden">
                                    {post.coverImage ? (
                                        <img
                                            src={post.coverImage}
                                            alt={post.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <BookOpen className="text-white/50" size={64} />
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColors[post.category] || categoryColors.consejos}`}>
                                            {categoryLabels[post.category] || post.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                        {post.title}
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                        {post.excerpt}
                                    </p>

                                    {/* Read More */}
                                    <div className="mt-4 flex items-center text-blue-600 dark:text-blue-400 font-medium group-hover:translate-x-2 transition-transform">
                                        Leer más
                                        <ArrowRight size={16} className="ml-1" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-16">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-gray-400">
                        &copy; 2025 FreelancersBB. Todos los derechos reservados.
                    </p>
                    <Link href="/" className="text-blue-400 hover:text-blue-300 mt-2 inline-block">
                        Volver al inicio
                    </Link>
                </div>
            </footer>
        </div>
    )
}
