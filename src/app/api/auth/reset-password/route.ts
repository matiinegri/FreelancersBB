import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json()

        if (!token || !password) {
            return NextResponse.json(
                { error: 'Token y contraseña son requeridos' },
                { status: 400 }
            )
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'La contraseña debe tener al menos 6 caracteres' },
                { status: 400 }
            )
        }

        // Buscar usuario con el token válido
        const user = await prisma.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpiry: {
                    gt: new Date() // Token no expirado
                }
            }
        })

        if (!user) {
            return NextResponse.json(
                { error: 'El enlace de recuperación es inválido o ha expirado' },
                { status: 400 }
            )
        }

        // Hashear nueva contraseña
        const hashedPassword = await bcrypt.hash(password, 10)

        // Actualizar contraseña y limpiar token
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null,
                lastPasswordChange: new Date()
            }
        })

        return NextResponse.json({
            message: 'Contraseña actualizada correctamente'
        })

    } catch (error) {
        console.error('Error in reset-password:', error)
        return NextResponse.json(
            { error: 'Error al restablecer la contraseña' },
            { status: 500 }
        )
    }
}
