import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

// Schema de validación para cliente
const clientRegistrationSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  email: z.string().email('Email inválido'),
  phone: z.string().refine((val) => {
    const cleanPhone = val.replace(/\D/g, '')
    return /^(?:(?:00)?549?)?(?:11|[2368]\d)\d{8}$/.test(cleanPhone)
  }, 'Debe ser un celular argentino válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
})

export async function POST(request: Request) {
  try {

    const body = await request.json()

    // Validar con Zod
    const validatedData = clientRegistrationSchema.parse(body)
    const { name, email, phone, password } = validatedData


    // Verificar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })


    if (existingUser) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con este email' },
        { status: 400 }
      )
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 12)

    // Crear el usuario cliente
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: 'CLIENT',
        verified: false
      }
    })

    // Devolver respuesta exitosa (sin incluir la contraseña)
    const { password: _, ...userWithoutPassword } = user

    // Enviar email de bienvenida
    try {
      const { sendEmail } = await import('@/lib/email')
      await sendEmail({
        to: email,
        subject: '¡Bienvenido a FreelancersBB!',
        html: `
          <h1>¡Hola ${name}!</h1>
          <p>Gracias por registrarte en FreelancersBB. Estamos emocionados de tenerte con nosotros.</p>
          <p>Ahora puedes buscar profesionales y solicitar servicios.</p>
        `
      })
    } catch (emailError) {
      console.error('Error sending welcome email:', emailError)
      // No fallar el registro si falla el email
    }

    return NextResponse.json({
      message: 'Cliente registrado exitosamente',
      user: userWithoutPassword
    })

  } catch (error) {
    console.error('Error registering client:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: 'Error interno del servidor al registrar cliente',
        // En producción no queremos mostrar detalles técnicos del error al usuario, pero sí loguearlo
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : undefined
      },
      { status: 500 }
    )
  } finally {
    // Asegurar que la conexión se cierra, aunque con Serverless/Edge esto es manejado diferente, es buena práctica
    try {
      await prisma.$disconnect()
    } catch (e) {
      // Ignorar error al desconectar
    }
  }
}
