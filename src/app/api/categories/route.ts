import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const ALL_CATEGORIES = [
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

export async function GET() {
  try {
    // Obtener categorías de la base de datos
    const dbCategories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    })

    // Combinar con las categorías estáticas para asegurar que todas estén presentes
    // Si la BD ya tiene las categorías, se usarán esas (prioridad a la BD para IDs consistentes)
    // Si faltan en la BD, se usarán las estáticas

    // Crear un mapa con las categorías de la BD por nombre para búsqueda rápida
    const dbCategoriesMap = new Map(dbCategories.map(c => [c.name, c]))

    // Construir la lista final
    const finalCategories = ALL_CATEGORIES.map(staticCat => {
      // Si existe en la BD, usamos la de la BD (que tiene el ID real)
      if (dbCategoriesMap.has(staticCat.name)) {
        return dbCategoriesMap.get(staticCat.name)
      }
      // Si no existe, usamos la estática
      return staticCat
    })

    return NextResponse.json(finalCategories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    // Fallback total
    return NextResponse.json(ALL_CATEGORIES)
  } finally {
    await prisma.$disconnect()
  }
}
