import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Obtener categorías de la base de datos
    const dbCategories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(dbCategories)
  } catch (error: any) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Error al cargar las categorías', details: error.message },
      { status: 500 }
    )
  }
}
