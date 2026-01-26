import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// Este endpoint es temporal y solo debe usarse una vez para crear el admin
// IMPORTANTE: Eliminar después de usar
export async function GET() {
    try {
        const email = 'admin@freelancersbb.com'
        const password = 'Darregueira987'
        const hashedPassword = await bcrypt.hash(password, 10)

        // Verificar si ya existe
        const existingAdmin = await prisma.user.findUnique({
            where: { email }
        })

        if (existingAdmin) {
            // Actualizar contraseña
            await prisma.user.update({
                where: { email },
                data: {
                    password: hashedPassword,
                    role: 'ADMIN'
                }
            })
            return NextResponse.json({
                message: 'Admin actualizado correctamente',
                email,
                info: 'Contraseña: Darregueira987'
            })
        }

        // Crear nuevo admin
        const admin = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name: 'Administrador FreelancersBB',
                role: 'ADMIN',
                verified: true
            }
        })

        return NextResponse.json({
            message: 'Admin creado correctamente',
            email: admin.email,
            info: 'Contraseña: Darregueira987'
        })

    } catch (error) {
        console.error('Error setting up admin:', error)
        return NextResponse.json(
            { error: 'Error configurando admin', details: String(error) },
            { status: 500 }
        )
    }
}
