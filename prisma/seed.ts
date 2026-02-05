import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Crear categorías de servicios
  const categories = [
    {
      name: 'Albañilería',
      description: 'Construcción, refacciones, mampostería y trabajos de obra',
      icon: '🏗️'
    },
    {
      name: 'Plomería',
      description: 'Instalaciones sanitarias, reparaciones y destapes',
      icon: '🔧'
    },
    {
      name: 'Electricidad',
      description: 'Instalaciones eléctricas, reparaciones y mantenimiento',
      icon: '⚡'
    },
    {
      name: 'Gas',
      description: 'Instalaciones de gas, reparaciones y certificaciones',
      icon: '🔥'
    },
    {
      name: 'Pintura',
      description: 'Pintura interior y exterior, empapelado',
      icon: '🎨'
    },
    {
      name: 'Carpintería',
      description: 'Muebles, puertas, ventanas y trabajos en madera',
      icon: '🪚'
    },
    {
      name: 'Jardinería',
      description: 'Mantenimiento de jardines, poda y paisajismo',
      icon: '🌱'
    },
    {
      name: 'Limpieza',
      description: 'Limpieza de casas, oficinas y espacios comerciales',
      icon: '🧽'
    },
    {
      name: 'Instalación de AA',
      description: 'Instalación, mantenimiento y reparación de aires acondicionados',
      icon: '❄️'
    },
    {
      name: 'Cuidador de Mascotas',
      description: 'Cuidado, paseo y asistencia de mascotas y animales domésticos',
      icon: '🐾'
    },
    {
      name: 'Arreglo de Heladeras',
      description: 'Reparación y mantenimiento de heladeras y freezers',
      icon: '🧊'
    },
    {
      name: 'Cerrajería',
      description: 'Apertura de puertas, cambio de cerraduras y copias de llaves',
      icon: '🔑'
    },
    {
      name: 'Diseño y Remodelaciones',
      description: 'Diseño de interiores y remodelaciones de espacios',
      icon: '🏠'
    },
    {
      name: 'Fotografía',
      description: 'Servicios de fotografía profesional para eventos y productos',
      icon: '📸'
    },
    {
      name: 'Herrería',
      description: 'Trabajos en hierro, rejas, portones y estructuras metálicas',
      icon: '⚙️'
    },
    {
      name: 'Mudanzas',
      description: 'Servicio de mudanzas y fletes',
      icon: '🚚'
    }
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category
    })
  }

  console.log('✅ Categories seeded successfully')

  // Crear usuarios clientes de ejemplo
  const clients = [
    {
      email: 'maria.gonzalez@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'María González',
      phone: '2914567890',
      role: 'CLIENT',
      verified: true
    },
    {
      email: 'carlos.rodriguez@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Carlos Rodríguez',
      phone: '2914567891',
      role: 'CLIENT',
      verified: true
    },
    {
      email: 'ana.martinez@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Ana Martínez',
      phone: '2914567892',
      role: 'CLIENT',
      verified: true
    },
    {
      email: 'jorge.lopez@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Jorge López',
      phone: '2914567893',
      role: 'CLIENT',
      verified: true
    },
    {
      email: 'sofia.perez@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Sofía Pérez',
      phone: '2914567894',
      role: 'CLIENT',
      verified: true
    }
  ]

  const createdClients = []
  for (const client of clients) {
    const createdClient = await prisma.user.upsert({
      where: { email: client.email },
      update: {},
      create: client
    })
    createdClients.push(createdClient)
  }

  console.log('✅ Client users created')

  // Crear usuarios profesionales de ejemplo
  const professionals = [
    {
      email: 'juan.plomero@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Juan Carlos Fernández',
      phone: '2911234567',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'roberto.electricista@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Roberto Silva',
      phone: '2911234568',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'miguel.albanil@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Miguel Ángel Gómez',
      phone: '2911234569',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'fernando.gasista@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Fernando Ruiz',
      phone: '2911234570',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'pablo.pintor@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Pablo Méndez',
      phone: '2911234571',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'diego.carpintero@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Diego Morales',
      phone: '2911234572',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'lucas.jardinero@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Lucas Herrera',
      phone: '2911234573',
      role: 'PROFESSIONAL',
      verified: true
    },
    {
      email: 'andrea.limpieza@email.com',
      password: await bcryptjs.hash('123456', 10),
      name: 'Andrea Castro',
      phone: '2911234574',
      role: 'PROFESSIONAL',
      verified: true
    }
  ]

  const createdProfessionals = []
  for (const professional of professionals) {
    const createdProfessional = await prisma.user.upsert({
      where: { email: professional.email },
      update: {},
      create: professional
    })
    createdProfessionals.push(createdProfessional)
  }

  console.log('✅ Professional users created')

  // Obtener las categorías creadas
  const allCategories = await prisma.category.findMany()

  // Crear perfiles profesionales
  const professionalProfiles = [
    {
      userId: createdProfessionals[0].id,
      description: 'Plomero con más de 15 años de experiencia en Bahía Blanca. Especializado en instalaciones sanitarias, reparación de pérdidas, destapaciones y renovaciones completas de baños. Atención las 24 horas para emergencias.',
      experience: 15,
      location: 'Centro, Bahía Blanca',
      hourlyRate: 3500,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 127,
      rating: 4.8,
      reviewCount: 89,
      isPremium: true,
      premiumUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    },
    {
      userId: createdProfessionals[1].id,
      description: 'Electricista matriculado con especialización en instalaciones domiciliarias e industriales. Certificado en normativas de seguridad eléctrica. Realizo tableros, instalaciones nuevas y mantenimiento preventivo.',
      experience: 12,
      location: 'Villa Mitre, Bahía Blanca',
      hourlyRate: 4000,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 156,
      rating: 4.9,
      reviewCount: 134,
      isPremium: true,
      premiumUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    },
    {
      userId: createdProfessionals[2].id,
      description: 'Maestro mayor de obras con amplia experiencia en construcción y reformas. Especializado en ampliaciones, revoques, contrapisos y trabajos de mampostería. Trabajo con equipo propio.',
      experience: 20,
      location: 'Palihue, Bahía Blanca',
      hourlyRate: 3200,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 98,
      rating: 4.7,
      reviewCount: 76,
      isPremium: false
    },
    {
      userId: createdProfessionals[3].id,
      description: 'Gasista matriculado con habilitación para trabajos en gas natural y envasado. Especializado en instalaciones de calefones, cocinas, estufas y reparaciones de pérdidas. Certifico instalaciones.',
      experience: 18,
      location: 'Barrio Belgrano, Bahía Blanca',
      hourlyRate: 4500,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 203,
      rating: 4.9,
      reviewCount: 167,
      isPremium: true,
      premiumUntil: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000)
    },
    {
      userId: createdProfessionals[4].id,
      description: 'Pintor especializado en interiores y exteriores. Trabajo con pinturas de primera calidad, látex, esmaltes y texturas. También realizo empapelado y trabajos decorativos. Presupuestos sin cargo.',
      experience: 10,
      location: 'Noroeste, Bahía Blanca',
      hourlyRate: 2800,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 145,
      rating: 4.6,
      reviewCount: 98,
      isPremium: false
    },
    {
      userId: createdProfessionals[5].id,
      description: 'Carpintero especializado en muebles a medida y restauración. Trabajo en madera maciza y melamina. Realizo cocinas, placares, muebles de living y reparaciones. Diseños únicos y funcionales.',
      experience: 14,
      location: 'Villa Rosas, Bahía Blanca',
      hourlyRate: 3800,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 89,
      rating: 4.8,
      reviewCount: 71,
      isPremium: false
    },
    {
      userId: createdProfessionals[6].id,
      description: 'Jardinero y paisajista con conocimientos en diseño de espacios verdes. Especializado en mantenimiento de jardines, poda de árboles, plantación y sistemas de riego. Trabajo con plantas autóctonas.',
      experience: 8,
      location: 'Villa Libre, Bahía Blanca',
      hourlyRate: 2500,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 167,
      rating: 4.7,
      reviewCount: 134,
      isPremium: false
    },
    {
      userId: createdProfessionals[7].id,
      description: 'Servicio profesional de limpieza para hogares y oficinas. Equipo especializado en limpieza post-obra, desinfección y mantenimiento regular. Productos ecológicos disponibles. Cobertura en toda la ciudad.',
      experience: 6,
      location: 'Zona Sur, Bahía Blanca',
      hourlyRate: 2200,
      availability: true,
      verified: true,
      verifiedAt: new Date(),
      totalJobs: 298,
      rating: 4.5,
      reviewCount: 201,
      isPremium: true,
      premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }
  ]

  const createdProfiles = []
  for (let i = 0; i < professionalProfiles.length; i++) {
    const profile = await prisma.professional.upsert({
      where: { userId: professionalProfiles[i].userId },
      update: {},
      create: {
        ...professionalProfiles[i],
        categories: {
          connect: [{ id: allCategories[i]?.id || allCategories[0].id }]
        }
      }
    })
    createdProfiles.push(profile)
  }

  console.log('✅ Professional profiles created')

  // Crear solicitudes de servicios
  const serviceRequests = [
    {
      clientId: createdClients[0].id,
      title: 'Reparación urgente de pérdida en baño',
      description: 'Tengo una pérdida importante en el baño principal que está afectando el techo del living. Necesito que vengan hoy mismo si es posible. La pérdida parece venir del inodoro y ya está chorreando bastante agua.',
      categoryId: allCategories.find(cat => cat.name === 'Plomería')?.id || allCategories[0].id,
      location: 'Barrio Centro',
      budget: 15000,
      urgency: 'urgent',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[1].id,
      title: 'Instalación eléctrica para ampliación',
      description: 'Estoy haciendo una ampliación en mi casa y necesito la instalación eléctrica completa para 3 ambientes nuevos. Incluye puntos de luz, tomacorrientes y conexión al tablero principal. La obra está casi terminada.',
      categoryId: allCategories.find(cat => cat.name === 'Electricidad')?.id || allCategories[0].id,
      location: 'Villa Mitre',
      budget: 85000,
      urgency: 'normal',
      status: 'OPEN',
      preferredContact: 'PHONE'
    },
    {
      clientId: createdClients[2].id,
      title: 'Pintura interior de casa completa',
      description: 'Necesito pintar toda la casa por dentro. Son aproximadamente 120m2, 3 dormitorios, living-comedor, cocina y 2 baños. Las paredes están en buen estado, solo necesitan una mano de pintura. Prefiero colores claros.',
      categoryId: allCategories.find(cat => cat.name === 'Pintura')?.id || allCategories[0].id,
      location: 'Palihue',
      budget: 120000,
      urgency: 'low',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[3].id,
      title: 'Instalación de calefón a gas',
      description: 'Compré un calefón nuevo y necesito que un gasista matriculado lo instale. Ya tengo la conexión de gas cerca, solo falta conectar el calefón y hacer las pruebas correspondientes. También necesito el certificado.',
      categoryId: allCategories.find(cat => cat.name === 'Gas')?.id || allCategories[0].id,
      location: 'Barrio Belgrano',
      budget: 25000,
      urgency: 'normal',
      status: 'OPEN',
      preferredContact: 'PHONE'
    },
    {
      clientId: createdClients[4].id,
      title: 'Cocina a medida en melamina',
      description: 'Busco carpintero para hacer una cocina completa a medida. El espacio es de 3.5m x 2.5m en forma de L. Necesito muebles bajo mesada, alacenas y mesada. Tengo el diseño ya pensado y las medidas exactas.',
      categoryId: allCategories.find(cat => cat.name === 'Carpintería')?.id || allCategories[0].id,
      location: 'Villa Rosas',
      budget: 180000,
      urgency: 'low',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[0].id,
      title: 'Mantenimiento de jardín mensual',
      description: 'Busco jardinero para mantenimiento mensual de mi jardín. Incluye corte de césped, poda de plantas, riego y limpieza general. El jardín es mediano, unos 150m2. Prefiero alguien que pueda venir siempre el mismo día.',
      categoryId: allCategories.find(cat => cat.name === 'Jardinería')?.id || allCategories[0].id,
      location: 'Villa Libre',
      budget: null,
      urgency: 'low',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[1].id,
      title: 'Limpieza post-construcción',
      description: 'Terminé una remodelación importante y necesito limpieza profunda post-obra. Hay mucho polvo, restos de cemento y pintura. Son aproximadamente 80m2. Necesito que quede impecable para mudarme la próxima semana.',
      categoryId: allCategories.find(cat => cat.name === 'Limpieza')?.id || allCategories[0].id,
      location: 'Zona Sur',
      budget: 35000,
      urgency: 'high',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[2].id,
      title: 'Reparación de grifo de cocina',
      description: 'El grifo de la cocina no cierra bien y gotea constantemente. Creo que necesita cambio de los cuerillos o alguna reparación menor. Es un grifo monocomando que tiene unos 3 años.',
      categoryId: allCategories.find(cat => cat.name === 'Plomería')?.id || allCategories[0].id,
      location: 'Noroeste',
      budget: 8000,
      urgency: 'normal',
      status: 'OPEN',
      preferredContact: 'PHONE'
    },
    {
      clientId: createdClients[3].id,
      title: 'Construcción de pared divisoria',
      description: 'Necesito construir una pared para dividir un ambiente grande. La pared sería de unos 3.5 metros de largo por 2.6 de alto. Preferiblemente en durlock o ladrillo hueco, lo que sea más conveniente y económico.',
      categoryId: allCategories.find(cat => cat.name === 'Albañilería')?.id || allCategories[0].id,
      location: 'Centro',
      budget: 45000,
      urgency: 'normal',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    },
    {
      clientId: createdClients[4].id,
      title: 'Arreglo de persiana y pintura de frente',
      description: 'Tengo una persiana que no sube y necesito que la reparen. Aprovecho para pintar todo el frente de la casa que está bastante desgastado. Son unos 40m2 de frente.',
      categoryId: allCategories.find(cat => cat.name === 'Pintura')?.id || allCategories[0].id,
      location: 'Palihue',
      budget: 55000,
      urgency: 'low',
      status: 'OPEN',
      preferredContact: 'WHATSAPP'
    }
  ]

  for (const request of serviceRequests) {
    await prisma.serviceRequest.upsert({
      where: {
        id: `${request.clientId}-${request.title.replace(/\s+/g, '-').toLowerCase()}`
      },
      update: {},
      create: request
    })
  }

  console.log('✅ Service requests created')

  // Crear un usuario administrador de ejemplo
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@freelancersbb.com' },
    update: {
      password: await bcryptjs.hash('Darregueira987', 10)
    },
    create: {
      email: 'admin@freelancersbb.com',
      password: await bcryptjs.hash('Darregueira987', 10),
      name: 'Administrador FreelancersBB',
      role: 'ADMIN',
      verified: true
    }
  })

  console.log('✅ Admin user created')

  console.log('')
  console.log('🎉 Seeding completed!')
  console.log('')
  console.log('📊 Datos creados:')
  console.log('   • 10 categorías de servicios')
  console.log('   • 5 clientes de prueba')
  console.log('   • 8 profesionales de prueba')
  console.log('   • 11 solicitudes de servicios')
  console.log('')
  console.log('🔑 Usuarios de prueba (password: 123456):')
  console.log('   👥 Clientes:')
  console.log('   • maria.gonzalez@email.com')
  console.log('   • carlos.rodriguez@email.com')
  console.log('   • ana.martinez@email.com')
  console.log('   • jorge.lopez@email.com')
  console.log('   • sofia.perez@email.com')
  console.log('')
  console.log('   🔧 Profesionales:')
  console.log('   • juan.plomero@email.com (Plomero Premium)')
  console.log('   • roberto.electricista@email.com (Electricista Premium)')
  console.log('   • miguel.albanil@email.com (Albañil)')
  console.log('   • fernando.gasista@email.com (Gasista Premium)')
  console.log('   • pablo.pintor@email.com (Pintor)')
  console.log('   • diego.carpintero@email.com (Carpintero)')
  console.log('   • lucas.jardinero@email.com (Jardinero)')
  console.log('   • andrea.limpieza@email.com (Limpieza Premium)')
  console.log('')
  console.log('   👑 Admin:')
  console.log('   • admin@freelancersbb.com')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
