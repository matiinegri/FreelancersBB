import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {


    // Obtener categorías de la base de datos
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    })



    return NextResponse.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)

    // Fallback: devolver categorías estáticas si la BD falla
    const fallbackCategories = [
      {
        id: 'plomeria',
        name: 'Plomería',
        description: 'Reparación e instalación de sistemas de agua',
        icon: '🔧',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'electricidad',
        name: 'Electricidad',
        description: 'Instalaciones y reparaciones eléctricas',
        icon: '⚡',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'albanileria',
        name: 'Albañilería',
        description: 'Construcción y reparaciones de obra',
        icon: '🧱',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'gas',
        name: 'Gas',
        description: 'Instalaciones y reparaciones de gas',
        icon: '🔥',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'carpinteria',
        name: 'Carpintería',
        description: 'Trabajos en madera y muebles',
        icon: '🪚',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'pintura',
        name: 'Pintura',
        description: 'Pintura de interiores y exteriores',
        icon: '🎨',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'jardineria',
        name: 'Jardinería',
        description: 'Mantenimiento de jardines y espacios verdes',
        icon: '🌿',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'limpieza',
        name: 'Limpieza',
        description: 'Limpieza residencial y comercial',
        icon: '🧹',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'instalacion-aa',
        name: 'Instalación de AA',
        description: 'Instalación, mantenimiento y reparación de aires acondicionados',
        icon: '❄️',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'cuidador-mascotas',
        name: 'Cuidador de Mascotas',
        description: 'Cuidado, paseo y asistencia de mascotas',
        icon: '🐾',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'arreglo-heladeras',
        name: 'Arreglo de Heladeras',
        description: 'Reparación y mantenimiento de heladeras y freezers',
        icon: '🧊',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'cerrajeria',
        name: 'Cerrajería',
        description: 'Apertura de puertas, cambio de cerraduras y copias de llaves',
        icon: '🔑',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'diseno-remodelaciones',
        name: 'Diseño y Remodelaciones',
        description: 'Diseño de interiores y remodelaciones de espacios',
        icon: '🏠',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'fotografia',
        name: 'Fotografía',
        description: 'Servicios de fotografía profesional para eventos y productos',
        icon: '📸',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'herreria',
        name: 'Herrería',
        description: 'Trabajos en hierro, rejas, portones y estructuras metálicas',
        icon: '⚙️',
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'mudanzas',
        name: 'Mudanzas',
        description: 'Servicio de mudanzas y fletes',
        icon: '🚚',
        active: true,
        createdAt: new Date().toISOString()
      }
    ]

    return NextResponse.json(fallbackCategories)
  } finally {
    await prisma.$disconnect()
  }
}
