import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const blogPosts = [
    // CONSEJOS - Tips prácticos para el hogar
    {
        slug: 'que-hacer-si-huele-a-gas',
        title: '¿Qué hacer si huele a gas en tu casa?',
        excerpt: 'Pasos esenciales para actuar de forma segura ante una fuga de gas. Conocé las medidas inmediatas que pueden salvar vidas.',
        content: `El olor a gas en el hogar es una situación de emergencia que requiere acción inmediata. Seguí estos pasos:

**¿Qué hacer inmediatamente?**

• NO enciendas ni apagues luces ni electrodomésticos
• NO uses el teléfono celular dentro de la casa
• Abrí todas las puertas y ventanas para ventilar
• Cerrá la llave de paso del gas (generalmente cerca del medidor)
• Evacuá a todos los miembros de la familia y mascotas
• Llamá a un gasista matriculado desde afuera de la casa

**¿Cómo identificar una fuga?**

• Olor característico a "huevo podrido" (se le agrega a propósito al gas)
• Silbido o ruido cerca de las cañerías
• Llama del piloto que se apaga frecuentemente

**Prevención:**

• Hacé revisar las instalaciones de gas una vez al año
• Verificá que los artefactos tengan la etiqueta de aprobación
• Asegurate de tener buena ventilación en ambientes con artefactos a gas

**Importante:** Solo un gasista matriculado puede reparar instalaciones de gas. Nunca intentes arreglarlo vos mismo.`,
        category: 'consejos',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'como-evitar-cortocircuitos-en-verano',
        title: '¿Cómo evitar cortocircuitos en verano?',
        excerpt: 'El uso intensivo de aires acondicionados puede sobrecargar la instalación eléctrica. Aprendé a prevenir problemas.',
        content: `El verano trae consigo un mayor consumo eléctrico que puede provocar sobrecargas. Seguí estos consejos:

**Señales de alerta:**

• Luces que parpadean cuando encendés un electrodoméstico
• Enchufes o cables que se calientan
• Olor a quemado cerca de tomacorrientes
• Disyuntor que salta frecuentemente

**¿Cómo prevenir problemas?**

• No uses múltiples electrodomésticos de alto consumo al mismo tiempo
• Evitá usar zapatillas eléctricas en cadena (una conectada a otra)
• Verificá que los cables del aire acondicionado estén en buen estado
• No sobrecargues un solo tomacorriente con muchos aparatos

**El aire acondicionado:**

• Cada equipo de aire debe tener su propio circuito
• La instalación eléctrica debe soportar la potencia del equipo
• Limpiá los filtros regularmente para evitar que trabaje de más
• Usá termostato a 24°C para equilibrar confort y consumo

**Cuándo llamar a un electricista:**

• Si el disyuntor salta más de una vez por semana
• Si notás chispas al conectar o desconectar aparatos
• Si los enchufes están flojos o dañados
• Si vas a instalar un nuevo aire acondicionado`,
        category: 'consejos',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'mantenimiento-preventivo-del-termotanque',
        title: 'Mantenimiento preventivo del termotanque: lo que debés saber',
        excerpt: 'Un termotanque bien mantenido dura más años y consume menos. Te explicamos cómo cuidarlo correctamente.',
        content: `El termotanque es uno de los electrodomésticos más usados y menos atendidos. Un buen mantenimiento puede extender su vida útil significativamente.

**¿Cada cuánto hacer mantenimiento?**

• Revisión general: una vez al año
• Limpieza de tanque: cada 2-3 años
• Cambio de ánodo de magnesio: cada 3-5 años

**Señales de que necesita atención:**

• El agua caliente dura menos que antes
• Hace ruidos extraños al calentar
• Gotea por la base o las conexiones
• El agua sale de color oxidado

**Consejos de uso diario:**

• Regulá el termostato entre 50-60°C (no más caliente de lo necesario)
• Si te vas de vacaciones, apagalo para ahorrar energía
• Dejá espacio alrededor para ventilación
• No instales nada encima ni muy cerca

**¿Eléctrico o a gas?**

• A gas: más económico en consumo, requiere ventilación
• Eléctrico: más seguro, instalación más simple
• Solar: inversión inicial alta, ahorro a largo plazo

**Importante:** La instalación y reparación de termotanques a gas solo puede ser realizada por un gasista matriculado.`,
        category: 'consejos',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'como-detectar-perdidas-de-agua-ocultas',
        title: '¿Cómo detectar pérdidas de agua ocultas en tu casa?',
        excerpt: 'Las pérdidas invisibles pueden aumentar tu factura de agua y causar daños estructurales. Aprendé a detectarlas a tiempo.',
        content: `Una pérdida de agua oculta puede pasar desapercibida durante meses, causando daños importantes. Aprendé a detectarlas:

**Señales de alerta:**

• Factura de agua inusualmente alta
• Manchas de humedad en paredes o techos
• Pintura descascarada o hinchada
• Olor a humedad persistente
• Pisos que suenan "huecos" al caminar

**Prueba simple del medidor:**

1. Cerrá todas las canillas y electrodomésticos que usen agua
2. Anotá el número del medidor
3. Esperá 1 hora sin usar agua
4. Si el número cambió, hay una pérdida

**¿Dónde revisar?**

• Inodoro: tirá un poco de colorante en el tanque. Si aparece en el inodoro sin tirar la cadena, hay pérdida
• Canillas: gotera constante = pérdida importante
• Conexiones de lavarropas y lavavajillas
• Calderas y radiadores
• Pileta de la cocina (revisar debajo)

**Qué hacer si encontrás una pérdida:**

• Cerrá la llave de paso general
• Secá el agua para evitar más daños
• Documentá con fotos para el seguro si corresponde
• Llamá a un plomero profesional

**Prevención:**

• Revisá regularmente los lugares propensos a pérdidas
• No ignores goteras pequeñas
• Reemplazá mangueras viejas de lavarropas`,
        category: 'consejos',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'preparar-casa-para-el-invierno',
        title: '¿Cómo preparar tu casa para el invierno?',
        excerpt: 'Checklist completo para que tu hogar esté listo para los meses fríos. Calefacción, aislamiento y más.',
        content: `Antes de que llegue el frío, asegurate de que tu casa esté lista. Esta guía te ayudará a evitar problemas y ahorrar energía.

**Calefacción - revisar antes del invierno:**

• Hacé una prueba de encendido de estufas y calderas
• Limpiá los filtros de calefactores y aires acondicionados
• Verificá que los conductos de ventilación no estén obstruidos
• Revisá el estado de los pilotos en artefactos a gas

**Instalación de gas:**

• Contratá un gasista matriculado para la revisión anual
• Verificá que no haya pérdidas en cañerías
• Asegurate de tener buena ventilación en cada ambiente
• Nunca tapes las ventilaciones de ambientes

**Aislamiento térmico:**

• Revisá burletes de puertas y ventanas
• Sellá rendijas por donde entre aire frío
• Considerá cortinas gruesas o dobles vidrios
• El aislamiento de techos reduce hasta 30% el gasto en calefacción

**Instalación eléctrica:**

• Verificá que los tomacorrientes soporten la carga de calefactores eléctricos
• No uses alargues para estufas eléctricas de alto consumo
• Revisá el estado de cables y enchufes

**Checklist rápido:**

✓ Estufas y calderas funcionando correctamente
✓ Instalación de gas revisada por profesional
✓ Burletes en buen estado
✓ Stock de repuestos básicos (pilas para encendido, etc.)`,
        category: 'consejos',
        authorName: 'FreelancersBB',
        published: true
    },
    // NOTICIAS - Noticias locales de Bahía Blanca
    {
        slug: 'cursos-gratuitos-oficios-2026-bahia-blanca',
        title: 'Cursos gratuitos de oficios en Bahía Blanca para 2026',
        excerpt: 'El Ministerio de Trabajo ofrece formación gratuita en electricidad, plomería y gas para residentes de la región.',
        content: `El Ministerio de Trabajo de la Provincia de Buenos Aires anunció la apertura de inscripciones para cursos de formación laboral gratuitos, con opciones especialmente diseñadas para quienes buscan insertarse en el mercado de los oficios.

**Cursos disponibles en la región:**

• Montador electricista
• Auxiliar en instalaciones sanitarias
• Auxiliar en instalaciones de gas
• Técnico en refrigeración básica

**Requisitos para inscribirse:**

• Ser mayor de 18 años
• Tener DNI argentino
• No es necesario tener experiencia previa
• Residir en la provincia de Buenos Aires

**¿Por qué capacitarse en oficios?**

Los oficios representan una de las salidas laborales más demandadas en la región. Según datos recientes, el 79% de las empresas industriales de Bahía Blanca buscan perfiles técnicos capacitados.

La formación oficial además permite acceder a matrículas habilitantes, especialmente importantes en rubros como gas y electricidad donde se requiere certificación.

**Cómo inscribirse:**

Las inscripciones se realizan a través de la página web del Ministerio de Trabajo de la Provincia de Buenos Aires. Los cursos tienen cupos limitados, por lo que se recomienda inscribirse con anticipación.

Esta iniciativa busca mejorar la empleabilidad de los trabajadores y cubrir la demanda creciente de profesionales calificados en la región.`,
        category: 'noticias',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'demanda-laboral-industrial-bahia-blanca-2025',
        title: 'Aumenta la demanda de técnicos y oficios en Bahía Blanca',
        excerpt: 'El índice de demanda laboral industrial muestra recuperación, con especial énfasis en perfiles técnicos.',
        content: `El Índice de Demanda Laboral Industrial (IDELAI) de Bahía Blanca muestra señales de recuperación en el último período, con un dato destacable: la creciente búsqueda de perfiles técnicos especializados.

**Datos destacados:**

• 79% de las búsquedas laborales requieren formación técnica
• Los sectores más activos: construcción, mantenimiento industrial y servicios
• Electricistas, gasistas y plomeros entre los más solicitados

**¿Por qué crece la demanda?**

La recuperación de la actividad económica y los proyectos de infraestructura en la región impulsan la necesidad de trabajadores calificados. También influye el recambio generacional, ya que muchos profesionales de oficios están en edad de jubilarse.

**Oportunidades para profesionales:**

• Mayor valoración de oficios certificados
• Posibilidad de trabajar de forma independiente
• Demanda constante en servicios de emergencia (24hs)
• Proyectos de construcción y renovación activos

**El portal de empleo municipal:**

La Municipalidad de Bahía Blanca cuenta con un Portal de Empleo digital que conecta a quienes buscan trabajo con empresas y particulares que necesitan servicios. Es una herramienta útil tanto para profesionales de oficios como para vecinos que necesitan contratar servicios.

Este panorama representa una oportunidad para quienes buscan desarrollarse en el sector de oficios y servicios del hogar.`,
        category: 'noticias',
        authorName: 'FreelancersBB',
        published: true
    },
    {
        slug: 'consejos-post-inundacion-instalaciones-hogar',
        title: 'Recomendaciones para revisar tu hogar después de una inundación',
        excerpt: 'Tras los eventos climáticos extremos, es fundamental revisar las instalaciones del hogar antes de volver a usarlas.',
        content: `Las inundaciones pueden causar daños severos a las instalaciones del hogar que no siempre son visibles. Después de un evento de este tipo, es crucial hacer revisiones antes de retomar el uso normal.

**Instalación eléctrica - CRÍTICO:**

• NO enciendas la electricidad sin una revisión profesional
• El agua puede haber dañado cables, tomacorrientes y tableros
• Revisá especialmente el tablero principal y los disyuntores
• Los electrodomésticos que se mojaron deben ser revisados antes de usar

**Instalación de gas:**

• Llamá a un gasista matriculado antes de encender artefactos
• Las cañerías pueden haberse dañado o desconectado
• Verificá que no haya olores extraños
• Los pilotos pueden estar apagados o dañados

**Instalación de agua:**

• Hacé correr el agua unos minutos antes de consumirla
• Revisá si hay pérdidas nuevas en las conexiones
• Verificá el estado del termotanque si estuvo sumergido
• Controlá que los desagües funcionen correctamente

**Contratá profesionales:**

Es fundamental que las revisiones sean realizadas por profesionales matriculados que puedan certificar que las instalaciones están en condiciones seguras de uso.

**Documentá todo:**

Si tenés seguro del hogar, fotografiá todos los daños antes de realizar reparaciones. Esto facilitará el proceso de reclamo.

La seguridad de tu familia es lo primero. No te apures a restablecer servicios sin las verificaciones correspondientes.`,
        category: 'noticias',
        authorName: 'FreelancersBB',
        published: true
    }
]

async function seedBlog() {
    console.log('🌱 Sembrando artículos del blog...')

    for (const post of blogPosts) {
        try {
            await prisma.blogPost.upsert({
                where: { slug: post.slug },
                update: {
                    title: post.title,
                    excerpt: post.excerpt,
                    content: post.content,
                    category: post.category,
                    authorName: post.authorName,
                    published: post.published
                },
                create: post
            })
            console.log(`✅ Creado: ${post.title}`)
        } catch (error) {
            console.error(`❌ Error creando "${post.title}":`, error)
        }
    }

    console.log('✨ Seed del blog completado!')
}

seedBlog()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
