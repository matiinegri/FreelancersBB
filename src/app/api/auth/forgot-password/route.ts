import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendEmail } from '@/lib/email'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()

        if (!email) {
            return NextResponse.json(
                { error: 'El email es requerido' },
                { status: 400 }
            )
        }

        // Buscar usuario por email
        const user = await prisma.user.findUnique({
            where: { email }
        })

        // Por seguridad, siempre respondemos con éxito (no revelamos si el email existe)
        if (!user) {
            return NextResponse.json({
                message: 'Si el email existe, recibirás un enlace de recuperación'
            })
        }

        // Generar token único
        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

        // Guardar token en la base de datos
        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpiry
            }
        })

        // Construir URL de recuperación
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://freelancers-bb.vercel.app'
        const resetUrl = `${baseUrl}/restablecer-password?token=${resetToken}`

        // Enviar email
        await sendEmail({
            to: email,
            subject: 'Recuperar contraseña - FreelancersBB',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #2563eb; margin: 0;">FreelancersBB</h1>
          </div>
          
          <div style="background-color: #f9fafb; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
            <h2 style="margin-top: 0; color: #111827;">Recuperar contraseña</h2>
            <p>Hola${user.name ? ` ${user.name}` : ''},</p>
            <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
            <p>Haz clic en el siguiente botón para crear una nueva contraseña:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                Restablecer contraseña
              </a>
            </div>
            
            <p style="font-size: 14px; color: #6b7280;">
              Este enlace expirará en <strong>1 hora</strong>.
            </p>
            <p style="font-size: 14px; color: #6b7280;">
              Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña permanecerá sin cambios.
            </p>
          </div>
          
          <div style="text-align: center; font-size: 12px; color: #9ca3af;">
            <p>© ${new Date().getFullYear()} FreelancersBB. Todos los derechos reservados.</p>
          </div>
        </body>
        </html>
      `
        })

        return NextResponse.json({
            message: 'Si el email existe, recibirás un enlace de recuperación'
        })

    } catch (error) {
        console.error('Error in forgot-password:', error)
        return NextResponse.json(
            { error: 'Error al procesar la solicitud' },
            { status: 500 }
        )
    }
}
