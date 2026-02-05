import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {


    await prisma.$connect()


    // Crear categorías para que la aplicación funcione (16 categorías)
    const categories = [
      { id: 'plomeria', name: 'Plomería', description: 'Instalaciones y reparaciones de plomería', icon: '🔧' },
      { id: 'electricidad', name: 'Electricidad', description: 'Instalaciones y reparaciones eléctricas', icon: '⚡' },
      { id: 'albanileria', name: 'Albañilería', description: 'Construcción y reparaciones de albañilería', icon: '🧱' },
      { id: 'gas', name: 'Gas', description: 'Instalaciones y reparaciones de gas', icon: '🔥' },
      { id: 'carpinteria', name: 'Carpintería', description: 'Trabajos en madera y muebles', icon: '🪚' },
      { id: 'pintura', name: 'Pintura', description: 'Pintura de interiores y exteriores', icon: '🎨' },
      { id: 'jardineria', name: 'Jardinería', description: 'Mantenimiento de jardines y espacios verdes', icon: '🌱' },
      { id: 'limpieza', name: 'Limpieza', description: 'Limpieza residencial y comercial', icon: '🧽' },
      { id: 'instalacion-aa', name: 'Instalación de AA', description: 'Instalación, mantenimiento y reparación de aires acondicionados', icon: '❄️' },
      { id: 'cuidador-mascotas', name: 'Cuidador de Mascotas', description: 'Cuidado, paseo y asistencia de mascotas', icon: '🐾' },
      { id: 'arreglo-heladeras', name: 'Arreglo de Heladeras', description: 'Reparación y mantenimiento de heladeras y freezers', icon: '🧊' },
      { id: 'cerrajeria', name: 'Cerrajería', description: 'Apertura de puertas, cambio de cerraduras y copias de llaves', icon: '🔑' },
      { id: 'diseno-remodelaciones', name: 'Diseño y Remodelaciones', description: 'Diseño de interiores y remodelaciones de espacios', icon: '🏠' },
      { id: 'fotografia', name: 'Fotografía', description: 'Servicios de fotografía profesional para eventos y productos', icon: '📸' },
      { id: 'herreria', name: 'Herrería', description: 'Trabajos en hierro, rejas, portones y estructuras metálicas', icon: '⚙️' },
      { id: 'mudanzas', name: 'Mudanzas', description: 'Servicio de mudanzas y fletes', icon: '🚚' }
    ]



    for (const category of categories) {
      try {
        await prisma.category.upsert({
          where: { name: category.name },
          update: {}, // No actualizar si ya existe
          create: {
            name: category.name,
            description: category.description,
            icon: category.icon
          }
        })

      } catch (error) {
        console.error(`Error creating category ${category.name}:`, error)
      }
    }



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
