import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('=== SEED API - CREATE BASIC CATEGORIES ===')
    
    await prisma.$connect()
    console.log('Database connected successfully')

    // Crear categorías básicas para que la aplicación funcione
    const categories = [
      { id: 'plomeria', name: 'Plomería', description: 'Instalaciones y reparaciones de plomería', icon: '🔧' },
      { id: 'electricidad', name: 'Electricidad', description: 'Instalaciones y reparaciones eléctricas', icon: '⚡' },
      { id: 'albanileria', name: 'Albañilería', description: 'Construcción y reparaciones de albañilería', icon: '🧱' },
      { id: 'gas', name: 'Gas', description: 'Instalaciones y reparaciones de gas', icon: '🔥' },
      { id: 'carpinteria', name: 'Carpintería', description: 'Trabajos en madera y muebles', icon: '🪚' },
      { id: 'pintura', name: 'Pintura', description: 'Pintura de interiores y exteriores', icon: '🎨' }
    ]

    console.log('Creating basic categories...')
    
    for (const category of categories) {
      try {
        await prisma.category.upsert({
          where: { id: category.id },
          update: {}, // No actualizar si ya existe
          create: category
        })
        console.log(`✅ Category created: ${category.name}`)
      } catch (error) {
        console.log(`Category ${category.name} might already exist:`, error)
      }
    }

    console.log('✅ Basic categories created successfully')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Categorías básicas creadas exitosamente. La aplicación está lista para usar.',
      data: {
        categories: categories.length,
        note: 'Ahora puedes registrarte como profesional y solicitar servicios'
      }
    })

  } catch (error) {
    console.error('=== SEED API ERROR ===')
    console.error('Error details:', error)
    
    return NextResponse.json(
      { 
        error: 'Error creando categorías básicas',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
