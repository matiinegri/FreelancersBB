import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Empezando a poblar la base de datos...')

  // Limpiar datos existentes
  await prisma.review.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.proposal.deleteMany()
  await prisma.serviceRequest.deleteMany()
  await prisma.certification.deleteMany()
  await prisma.skill.deleteMany()
  await prisma.portfolio.deleteMany()
  await prisma.professionalSettings.deleteMany()
  await prisma.professional.deleteMany()
  await prisma.user.deleteMany()
  await prisma.category.deleteMany()

  // Crear categorías
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Plomería',
        description: 'Instalación y reparación de tuberías, grifos, baños',
        icon: '🔧',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Electricidad',
        description: 'Instalaciones eléctricas, reparaciones, tableros',
        icon: '⚡',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Albañilería',
        description: 'Construcción, reformas, reparaciones estructurales',
        icon: '🧱',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Gas',
        description: 'Instalaciones de gas, reparaciones, matriculado',
        icon: '🔥',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Pintura',
        description: 'Pintado de interiores y exteriores, empapelado',
        icon: '🎨',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Carpintería',
        description: 'Muebles a medida, reparaciones, instalaciones',
        icon: '🪚',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Jardinería',
        description: 'Mantenimiento de jardines, poda, paisajismo',
        icon: '🌱',
        active: true
      }
    }),
    prisma.category.create({
      data: {
        name: 'Limpieza',
        description: 'Limpieza de hogar, oficinas, post-obra',
        icon: '🧽',
        active: true
      }
    })
  ])

  console.log(`✅ Creadas ${categories.length} categorías`)

  // Crear clientes
  const clients = await Promise.all([
    prisma.user.create({
      data: {
        email: 'maria.gonzalez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'María González',
        phone: '2914567890',
        role: 'CLIENT',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'carlos.rodriguez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Carlos Rodríguez',
        phone: '2914567891',
        role: 'CLIENT',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'ana.martinez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Ana Martínez',
        phone: '2914567892',
        role: 'CLIENT',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'jorge.lopez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Jorge López',
        phone: '2914567893',
        role: 'CLIENT',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'sofia.perez@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Sofía Pérez',
        phone: '2914567894',
        role: 'CLIENT',
        verified: true
      }
    })
  ])

  console.log(`✅ Creados ${clients.length} clientes`)

  // Crear profesionales
  const professionalUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'juan.plomero@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Juan Carlos Fernández',
        phone: '2911234567',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'roberto.electricista@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Roberto Silva',
        phone: '2911234568',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'miguel.albanil@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Miguel Ángel Gómez',
        phone: '2911234569',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'fernando.gasista@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Fernando Ruiz',
        phone: '2911234570',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'pablo.pintor@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Pablo Méndez',
        phone: '2911234571',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'diego.carpintero@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Diego Morales',
        phone: '2911234572',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'lucas.jardinero@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Lucas Herrera',
        phone: '2911234573',
        role: 'PROFESSIONAL',
        verified: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'andrea.limpieza@email.com',
        password: await bcrypt.hash('123456', 10),
        name: 'Andrea Castro',
        phone: '2911234574',
        role: 'PROFESSIONAL',
        verified: true
      }
    })
  ])

  console.log(`✅ Creados ${professionalUsers.length} usuarios profesionales`)

  // Crear perfiles profesionales
  const professionals = await Promise.all([
    // Plomero
    prisma.professional.create({
      data: {
        userId: professionalUsers[0].id,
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
        premiumUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        categories: {
          connect: [{ id: categories[0].id }] // Plomería
        }
      }
    }),
    // Electricista
    prisma.professional.create({
      data: {
        userId: professionalUsers[1].id,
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
        premiumUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        categories: {
          connect: [{ id: categories[1].id }] // Electricidad
        }
      }
    }),
    // Albañil
    prisma.professional.create({
      data: {
        userId: professionalUsers[2].id,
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
        isPremium: false,
        categories: {
          connect: [{ id: categories[2].id }] // Albañilería
        }
      }
    }),
    // Gasista
    prisma.professional.create({
      data: {
        userId: professionalUsers[3].id,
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
        premiumUntil: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
        categories: {
          connect: [{ id: categories[3].id }] // Gas
        }
      }
    }),
    // Pintor
    prisma.professional.create({
      data: {
        userId: professionalUsers[4].id,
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
        isPremium: false,
        categories: {
          connect: [{ id: categories[4].id }] // Pintura
        }
      }
    }),
    // Carpintero
    prisma.professional.create({
      data: {
        userId: professionalUsers[5].id,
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
        isPremium: false,
        categories: {
          connect: [{ id: categories[5].id }] // Carpintería
        }
      }
    }),
    // Jardinero
    prisma.professional.create({
      data: {
        userId: professionalUsers[6].id,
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
        isPremium: false,
        categories: {
          connect: [{ id: categories[6].id }] // Jardinería
        }
      }
    }),
    // Servicio de limpieza
    prisma.professional.create({
      data: {
        userId: professionalUsers[7].id,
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
        premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        categories: {
          connect: [{ id: categories[7].id }] // Limpieza
        }
      }
    })
  ])

  console.log(`✅ Creados ${professionals.length} perfiles profesionales`)

  // Crear habilidades para los profesionales
  const skills = [
    // Plomero
    { professionalId: professionals[0].id, name: 'Instalaciones sanitarias', level: 'Experto' },
    { professionalId: professionals[0].id, name: 'Reparación de pérdidas', level: 'Experto' },
    { professionalId: professionals[0].id, name: 'Destapaciones', level: 'Avanzado' },
    { professionalId: professionals[0].id, name: 'Instalación de calefones', level: 'Avanzado' },
    
    // Electricista
    { professionalId: professionals[1].id, name: 'Instalaciones domiciliarias', level: 'Experto' },
    { professionalId: professionals[1].id, name: 'Tableros eléctricos', level: 'Experto' },
    { professionalId: professionals[1].id, name: 'Iluminación LED', level: 'Avanzado' },
    { professionalId: professionals[1].id, name: 'Domótica básica', level: 'Intermedio' },
    
    // Albañil
    { professionalId: professionals[2].id, name: 'Mampostería', level: 'Experto' },
    { professionalId: professionals[2].id, name: 'Revoques', level: 'Experto' },
    { professionalId: professionals[2].id, name: 'Contrapisos', level: 'Avanzado' },
    { professionalId: professionals[2].id, name: 'Ampliaciones', level: 'Avanzado' },
    
    // Gasista
    { professionalId: professionals[3].id, name: 'Gas natural', level: 'Experto' },
    { professionalId: professionals[3].id, name: 'Gas envasado', level: 'Experto' },
    { professionalId: professionals[3].id, name: 'Calefacción central', level: 'Avanzado' },
    { professionalId: professionals[3].id, name: 'Certificaciones', level: 'Experto' },
    
    // Pintor
    { professionalId: professionals[4].id, name: 'Pintura interior', level: 'Experto' },
    { professionalId: professionals[4].id, name: 'Pintura exterior', level: 'Avanzado' },
    { professionalId: professionals[4].id, name: 'Texturas decorativas', level: 'Avanzado' },
    { professionalId: professionals[4].id, name: 'Empapelado', level: 'Intermedio' },
    
    // Carpintero
    { professionalId: professionals[5].id, name: 'Muebles a medida', level: 'Experto' },
    { professionalId: professionals[5].id, name: 'Restauración', level: 'Avanzado' },
    { professionalId: professionals[5].id, name: 'Instalación de cocinas', level: 'Avanzado' },
    { professionalId: professionals[5].id, name: 'Trabajos en melamina', level: 'Avanzado' },
    
    // Jardinero
    { professionalId: professionals[6].id, name: 'Diseño paisajístico', level: 'Avanzado' },
    { professionalId: professionals[6].id, name: 'Poda de árboles', level: 'Experto' },
    { professionalId: professionals[6].id, name: 'Sistemas de riego', level: 'Avanzado' },
    { professionalId: professionals[6].id, name: 'Plantas autóctonas', level: 'Experto' },
    
    // Limpieza
    { professionalId: professionals[7].id, name: 'Limpieza post-obra', level: 'Experto' },
    { professionalId: professionals[7].id, name: 'Desinfección', level: 'Avanzado' },
    { professionalId: professionals[7].id, name: 'Productos ecológicos', level: 'Avanzado' },
    { professionalId: professionals[7].id, name: 'Limpieza de oficinas', level: 'Experto' }
  ]

  await Promise.all(skills.map(skill => prisma.skill.create({ data: skill })))
  console.log(`✅ Creadas ${skills.length} habilidades`)

  // Crear solicitudes de servicios
  const serviceRequests = await Promise.all([
    prisma.serviceRequest.create({
      data: {
        clientId: clients[0].id,
        title: 'Reparación urgente de pérdida en baño',
        description: 'Tengo una pérdida importante en el baño principal que está afectando el techo del living. Necesito que vengan hoy mismo si es posible. La pérdida parece venir del inodoro y ya está chorreando bastante agua.',
        categoryId: categories[0].id, // Plomería
        location: 'Barrio Centro',
        budget: 15000,
        urgency: 'urgent',
        status: 'OPEN',
        preferredContact: 'WHATSAPP'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[1].id,
        title: 'Instalación eléctrica para ampliación',
        description: 'Estoy haciendo una ampliación en mi casa y necesito la instalación eléctrica completa para 3 ambientes nuevos. Incluye puntos de luz, tomacorrientes y conexión al tablero principal. La obra está casi terminada.',
        categoryId: categories[1].id, // Electricidad
        location: 'Villa Mitre',
        budget: 85000,
        urgency: 'normal',
        status: 'OPEN',
        preferredContact: 'PHONE'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[2].id,
        title: 'Pintura interior de casa completa',
        description: 'Necesito pintar toda la casa por dentro. Son aproximadamente 120m2, 3 dormitorios, living-comedor, cocina y 2 baños. Las paredes están en buen estado, solo necesitan una mano de pintura. Prefiero colores claros.',
        categoryId: categories[4].id, // Pintura
        location: 'Palihue',
        budget: 120000,
        urgency: 'low',
        status: 'OPEN',
        preferredContact: 'WHATSAPP'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[3].id,
        title: 'Instalación de calefón a gas',
        description: 'Compré un calefón nuevo y necesito que un gasista matriculado lo instale. Ya tengo la conexión de gas cerca, solo falta conectar el calefón y hacer las pruebas correspondientes. También necesito el certificado.',
        categoryId: categories[3].id, // Gas
        location: 'Barrio Belgrano',
        budget: 25000,
        urgency: 'normal',
        status: 'ASSIGNED',
        professionalId: professionals[3].id,
        preferredContact: 'PHONE'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[4].id,
        title: 'Cocina a medida en melamina',
        description: 'Busco carpintero para hacer una cocina completa a medida. El espacio es de 3.5m x 2.5m en forma de L. Necesito muebles bajo mesada, alacenas y mesada. Tengo el diseño ya pensado y las medidas exactas.',
        categoryId: categories[5].id, // Carpintería
        location: 'Villa Rosas',
        budget: 180000,
        urgency: 'low',
        status: 'OPEN',
        preferredContact: 'WHATSAPP'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[0].id,
        title: 'Mantenimiento de jardín mensual',
        description: 'Busco jardinero para mantenimiento mensual de mi jardín. Incluye corte de césped, poda de plantas, riego y limpieza general. El jardín es mediano, unos 150m2. Prefiero alguien que pueda venir siempre el mismo día.',
        categoryId: categories[6].id, // Jardinería
        location: 'Villa Libre',
        budget: null,
        urgency: 'low',
        status: 'OPEN',
        preferredContact: 'WHATSAPP'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[1].id,
        title: 'Limpieza post-construcción',
        description: 'Terminé una remodelación importante y necesito limpieza profunda post-obra. Hay mucho polvo, restos de cemento y pintura. Son aproximadamente 80m2. Necesito que quede impecable para mudarme la próxima semana.',
        categoryId: categories[7].id, // Limpieza
        location: 'Zona Sur',
        budget: 35000,
        urgency: 'high',
        status: 'COMPLETED',
        professionalId: professionals[7].id,
        preferredContact: 'WHATSAPP',
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[2].id,
        title: 'Reparación de grifo de cocina',
        description: 'El grifo de la cocina no cierra bien y gotea constantemente. Creo que necesita cambio de los cuerillos o alguna reparación menor. Es un grifo monocomando que tiene unos 3 años.',
        categoryId: categories[0].id, // Plomería
        location: 'Noroeste',
        budget: 8000,
        urgency: 'normal',
        status: 'COMPLETED',
        professionalId: professionals[0].id,
        preferredContact: 'PHONE',
        completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[3].id,
        title: 'Construcción de pared divisoria',
        description: 'Necesito construir una pared para dividir un ambiente grande. La pared sería de unos 3.5 metros de largo por 2.6 de alto. Preferiblemente en durlock o ladrillo hueco, lo que sea más conveniente y económico.',
        categoryId: categories[2].id, // Albañilería
        location: 'Centro',
        budget: 45000,
        urgency: 'normal',
        status: 'ASSIGNED',
        professionalId: professionals[2].id,
        preferredContact: 'WHATSAPP'
      }
    }),
    prisma.serviceRequest.create({
      data: {
        clientId: clients[4].id,
        title: 'Arreglo de persiana y pintura de frente',
        description: 'Tengo una persiana que no sube y necesito que la reparen. Aprovecho para pintar todo el frente de la casa que está bastante desgastado. Son unos 40m2 de frente.',
        categoryId: categories[4].id, // Pintura
        location: 'Palihue',
        budget: 55000,
        urgency: 'low',
        status: 'OPEN',
        preferredContact: 'WHATSAPP'
      }
    })
  ])

  console.log(`✅ Creadas ${serviceRequests.length} solicitudes de servicios`)

  console.log('✨ ¡Base de datos poblada exitosamente!')
  console.log('')
  console.log('📊 Resumen de datos creados:')
  console.log(`   • ${categories.length} categorías`)
  console.log(`   • ${clients.length} clientes`)
  console.log(`   • ${professionalUsers.length} profesionales`)
  console.log(`   • ${skills.length} habilidades`)
  console.log(`   • ${serviceRequests.length} solicitudes de servicios`)
  console.log('')
  console.log('🔑 Usuarios de prueba:')
  console.log('   Clientes:')
  console.log('   • maria.gonzalez@email.com / 123456')
  console.log('   • carlos.rodriguez@email.com / 123456')
  console.log('   • ana.martinez@email.com / 123456')
  console.log('')
  console.log('   Profesionales:')
  console.log('   • juan.plomero@email.com / 123456 (Plomero - Premium)')
  console.log('   • roberto.electricista@email.com / 123456 (Electricista - Premium)')
  console.log('   • miguel.albanil@email.com / 123456 (Albañil)')
  console.log('   • fernando.gasista@email.com / 123456 (Gasista - Premium)')
  console.log('   • pablo.pintor@email.com / 123456 (Pintor)')
  console.log('   • diego.carpintero@email.com / 123456 (Carpintero)')
  console.log('   • lucas.jardinero@email.com / 123456 (Jardinero)')
  console.log('   • andrea.limpieza@email.com / 123456 (Limpieza - Premium)')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
