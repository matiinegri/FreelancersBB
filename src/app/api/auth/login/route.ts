import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {

    const { email, password, rememberMe } = await request.json()


    // Validar datos
    if (!email || !password) {

      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      )
    }



    try {
      // Buscar usuario por email
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          profile: true // Incluir perfil de profesional si existe
        }
      })


      if (!user) {
        return NextResponse.json(
          { error: 'Email o contraseña incorrectos' },
          { status: 401 }
        )
      }

      // Verificar que el usuario tenga contraseña
      if (!user.password) {
        return NextResponse.json(
          { error: 'Usuario sin contraseña configurada' },
          { status: 401 }
        )
      }

      // Verificar contraseña
      const isValidPassword = await bcrypt.compare(password, user.password)

      if (!isValidPassword) {
        return NextResponse.json(
          { error: 'Email o contraseña incorrectos' },
          { status: 401 }
        )
      }

      // Login exitoso - devolver datos del usuario
      const responseData = {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasProfessionalProfile: !!user.profile
      }

      const response = NextResponse.json(responseData)

      // Configurar cookies según rememberMe
      const cookieOptions = rememberMe
        ? { path: '/', maxAge: 60 * 60 * 24 * 30 } // 30 días
        : { path: '/' } // Session cookie (se borra al cerrar navegador)

      response.cookies.set('userId', user.id, cookieOptions)
      response.cookies.set('userRole', user.role, cookieOptions)

      return response

    } catch (dbError) {
      console.error('Database error during login:', dbError)
      return NextResponse.json(
        { error: 'Error de conexión con la base de datos. Intente nuevamente.' },
        { status: 503 }
      )
    }

  } catch (error) {
    console.error('Error during login:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
