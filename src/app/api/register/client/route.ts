import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    console.log('Client registration attempt started')
    const body = await request.json()
    const { name, email, phone, password } = body
    console.log('Registration attempt for email:', email)

    // Validación básica
    if (!name || !email || !phone || !password) {
      console.log('Missing required fields')
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      console.log('Password too short')
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres' },
        { status: 400 }
      )
    }

    console.log('Checking if email exists...')
    // Verificar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    console.log('Email check completed, exists:', !!existingUser)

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
