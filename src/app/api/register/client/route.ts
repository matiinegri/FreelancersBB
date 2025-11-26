import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {

    const body = await request.json()
    const { name, email, phone, password } = body


    // Validación básica
    if (!name || !email || !phone || !password) {

      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    if (password.length < 6) {

      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres' },
        { status: 400 }
      )
    }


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
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error
    })
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : undefined
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
