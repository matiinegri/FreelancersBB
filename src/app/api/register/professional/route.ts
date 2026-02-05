import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { saveFile } from '@/lib/storage'


const professionalRegistrationSchema = z.object({
  // Información personal
  name: z.string().min(1, 'Nombre es requerido'),
  email: z.string().email('Email inválido'),
  phone: z.string().refine((val) => {
    const cleanPhone = val.replace(/\D/g, '')
    return /^(?:(?:00)?549?)?(?:11|[2368]\d)\d{8}$/.test(cleanPhone)
  }, 'Debe ser un celular argentino válido'),
  password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres'),

  // Información profesional
  categories: z.array(z.string()).min(1, 'Debe seleccionar al menos una categoría'),
  description: z.string().min(30, 'Descripción debe tener al menos 30 caracteres'),
  experience: z.number().min(0, 'Experiencia no puede ser negativa'),
  location: z.string().min(1, 'Ubicación es requerida'),


  // Plan seleccionado
  plan: z.enum(['basic', 'premium', 'pro'])
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    // Extract data
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const password = formData.get('password') as string
    const description = formData.get('description') as string
    const experience = parseInt(formData.get('experience') as string || '0')
    const location = formData.get('location') as string
    const plan = formData.get('plan') as any
    const categories = formData.getAll('categories') as string[]
    const documentFile = formData.get('document') as File | null
    const profilePhoto = formData.get('profilePhoto') as File | null

    // Construct object for Zod validation
    const rawData = {
      name, email, phone, password, description, experience, location, plan, categories
    }

    // Validar datos
    const validatedData = professionalRegistrationSchema.parse(rawData)

    // Handle document file upload (DNI)
    let documentUrl = null
    if (documentFile) {
      try {
        documentUrl = await saveFile(documentFile, 'documents')
      } catch (error) {
        console.error('Error uploading document file:', error)
      }
    }

    // Handle optional profile photo upload
    let profilePhotoUrl = null
    if (profilePhoto) {
      try {
        profilePhotoUrl = await saveFile(profilePhoto, 'profile-photos')
      } catch (error) {
        console.error('Error uploading profile photo:', error)
        // Continue without profile photo - it's optional
      }
    }

    // Intentar conectar a la base de datos
    try {
      // Verificar si el email ya existe
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email }
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Este email ya está registrado' },
          { status: 400 }
        )
      }

      // Verificar que las categorías existen
      const validCategories = await prisma.category.findMany({
        where: {
          id: { in: validatedData.categories }
        }
      })

      if (validCategories.length !== validatedData.categories.length) {
        return NextResponse.json(
          { error: 'Algunas categorías seleccionadas no son válidas' },
          { status: 400 }
        )
      }

      console.log('✅ Categorías validadas correctamente')

      // Hash de la contraseña
      const hashStart = Date.now()
      const hashedPassword = await bcrypt.hash(validatedData.password, 12)
      console.log(`⏱️ Hash password took ${Date.now() - hashStart}ms`)

      // Crear usuario y profesional en una transacción
      const dbStart = Date.now()
      const result = await prisma.$transaction(async (tx: any) => {
        // Crear usuario
        const user = await tx.user.create({
          data: {
            name: validatedData.name,
            email: validatedData.email,
            phone: validatedData.phone,
            password: hashedPassword,
            role: 'PROFESSIONAL',
            avatar: profilePhotoUrl // Foto de perfil opcional
          }
        })

        // Crear perfil profesional
        const professional = await tx.professional.create({
          data: {
            userId: user.id,
            description: validatedData.description,
            experience: validatedData.experience,
            location: validatedData.location,
            dniPassportUrl: documentUrl, // Save the URL
            isPremium: false  // SIEMPRE false - solo el webhook de MercadoPago puede activar premium después de confirmar pago
          }
        })

        // Conectar categorías
        console.log('🔍 Datos completos recibidos:', validatedData)
        console.log('🔍 Categorías seleccionadas:', validatedData.categories)

        // Conectar categorías al profesional usando la relación many-to-many
        await tx.professional.update({
          where: { id: professional.id },
          data: {
            categories: {
              connect: validatedData.categories.map(categoryId => ({ id: categoryId }))
            }
          }
        })

        console.log('✅ Todas las categorías conectadas correctamente')

        return { user, professional }
      })
      console.log(`⏱️ DB Transaction took ${Date.now() - dbStart}ms`)

      // Enviar email de bienvenida
      try {
        const emailStart = Date.now()
        const { sendEmail } = await import('@/lib/email')
        await sendEmail({
          to: validatedData.email,
          subject: '¡Bienvenido a FreelancersBB - Profesional!',
          html: `
            <h1>¡Hola ${validatedData.name}!</h1>
            <p>Gracias por registrarte como profesional en FreelancersBB.</p>
            <p>Tu perfil está siendo revisado. Te notificaremos cuando esté activo.</p>
          `
        })
        console.log(`⏱️ Email sending took ${Date.now() - emailStart}ms`)
      } catch (emailError) {
        console.error('Error sending welcome email:', emailError)
        // No fallar el registro si falla el email
      }

      return NextResponse.json({
        success: true,
        message: '¡Registro exitoso! Te contactaremos pronto para verificar tu cuenta.',
        data: {
          userId: result.user.id,
          professionalId: result.professional.id,
          plan: validatedData.plan
        }
      })

    } catch (dbError) {
      console.error('Database error during registration:', dbError)
      return NextResponse.json(
        { error: 'Error de conexión con la base de datos. Por favor, intente nuevamente.' },
        { status: 503 }
      )
    }

  } catch (error) {
    console.error('❌ Error en registro de profesional:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Datos inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
