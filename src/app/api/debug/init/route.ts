import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('Initializing basic data...')
    
    // Crear categorías básicas si no existen
    const categories = [
      { id: 'electricidad', name: 'Electricidad', description: 'Instalaciones y reparaciones eléctricas', icon: '⚡' },
      { id: 'plomeria', name: 'Plomería', description: 'Instalaciones y reparaciones de plomería', icon: '🔧' },
      { id: 'albanileria', name: 'Albañilería', description: 'Construcción y reparaciones de albañilería', icon: '🧱' },
      { id: 'carpinteria', name: 'Carpintería', description: 'Trabajos en madera y muebles', icon: '🪚' },
      { id: 'pintura', name: 'Pintura', description: 'Pintura de interiores y exteriores', icon: '🎨' },
      { id: 'gas', name: 'Gas', description: 'Instalaciones y reparaciones de gas', icon: '🔥' }
    ]
    
    const createdCategories = []
    
    for (const category of categories) {
      const existing = await prisma.category.findUnique({
        where: { id: category.id }
      })
      
      if (!existing) {
        const created = await prisma.category.create({
          data: category
        })
        createdCategories.push(created)
        console.log(`✅ Created category: ${category.name}`)
      } else {
        console.log(`ℹ️ Category already exists: ${category.name}`)
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Basic data initialized successfully',
      createdCategories: createdCategories.length
    })
    
  } catch (error) {
    console.error('❌ Error initializing data:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error initializing data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
