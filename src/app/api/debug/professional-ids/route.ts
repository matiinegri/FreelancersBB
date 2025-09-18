import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const professionals = await prisma.professional.findMany({
      select: {
        id: true,
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })
    
    console.log('🔍 IDs de Profesionales para Testing:')
    professionals.forEach((prof, index) => {
      console.log(`   ${index + 1}. ${prof.user.name} - ID: ${prof.id}`)
      console.log(`      Email: ${prof.user.email}`)
      console.log(`      URL: /profesional/${prof.id}`)
      console.log('')
    })
    
    return NextResponse.json({
      message: 'IDs mostrados en consola del servidor',
      count: professionals.length,
      professionals: professionals.map(p => ({
        id: p.id,
        name: p.user.name,
        email: p.user.email,
        testUrl: `/profesional/${p.id}`
      }))
    })
    
  } catch (error) {
    console.error('Error obteniendo IDs:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
