// scripts/seed-categories.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding categories...')

    const categories = [
        { name: 'Plomería', description: 'Instalaciones y reparaciones de plomería', icon: '🔧' },
        { name: 'Electricidad', description: 'Instalaciones y reparaciones eléctricas', icon: '⚡' },
        { name: 'Albañilería', description: 'Construcción y reparaciones de albañilería', icon: '🧱' },
        { name: 'Gas', description: 'Instalaciones y reparaciones de gas', icon: '🔥' },
        { name: 'Carpintería', description: 'Trabajos en madera y muebles', icon: '🪚' },
        { name: 'Pintura', description: 'Pintura de interiores y exteriores', icon: '🎨' },
        { name: 'Jardinería', description: 'Mantenimiento de jardines y espacios verdes', icon: '🌱' },
        { name: 'Limpieza', description: 'Limpieza residencial y comercial', icon: '🧽' },
        { name: 'Instalación de AA', description: 'Instalación, mantenimiento y reparación de aires acondicionados', icon: '❄️' },
        { name: 'Cuidador de Mascotas', description: 'Cuidado, paseo y asistencia de mascotas', icon: '🐾' },
        { name: 'Arreglo de Heladeras', description: 'Reparación y mantenimiento de heladeras y freezers', icon: '🧊' },
        { name: 'Cerrajería', description: 'Apertura de puertas, cambio de cerraduras y copias de llaves', icon: '🔑' },
        { name: 'Diseño y Remodelaciones', description: 'Diseño de interiores y remodelaciones de espacios', icon: '🏠' },
        { name: 'Fotografía', description: 'Servicios de fotografía profesional para eventos y productos', icon: '📸' },
        { name: 'Herrería', description: 'Trabajos en hierro, rejas, portones y estructuras metálicas', icon: '⚙️' },
        { name: 'Mudanzas', description: 'Servicio de mudanzas y fletes', icon: '🚚' }
    ]

    for (const category of categories) {
        try {
            await prisma.category.upsert({
                where: { name: category.name },
                update: { description: category.description, icon: category.icon },
                create: {
                    name: category.name,
                    description: category.description,
                    icon: category.icon
                }
            })
            console.log(`✅ Created/updated: ${category.name}`)
        } catch (error) {
            console.error(`❌ Error with ${category.name}:`, error)
        }
    }

    console.log('\n🎉 Seed completed!')

    const count = await prisma.category.count()
    console.log(`Total categories in DB: ${count}`)
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
