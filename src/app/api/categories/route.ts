import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Categorías estáticas por ahora
    const categories = [
      {
        id: '1',
        name: 'Plomería',
        description: 'Reparación e instalación de sistemas de agua',
        icon: '🔧',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Electricidad',
        description: 'Instalaciones y reparaciones eléctricas',
        icon: '⚡',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Albañilería',
        description: 'Construcción y reparaciones de obra',
        icon: '🧱',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '4',
        name: 'Pintura',
        description: 'Pintura interior y exterior',
        icon: '🎨',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '5',
        name: 'Gasista',
        description: 'Instalación y reparación de gas',
        icon: '🔥',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '6',
        name: 'Carpintería',
        description: 'Trabajos en madera y muebles',
        icon: '🪚',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '7',
        name: 'Climatización',
        description: 'Aire acondicionado y calefacción',
        icon: '❄️',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: '8',
        name: 'Jardinería',
        description: 'Mantenimiento de jardines y espacios verdes',
        icon: '🌱',
        active: true,
        createdAt: new Date().toISOString()
      }
    ]

    return NextResponse.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Error fetching categories' },
      { status: 500 }
    )
  }
}
