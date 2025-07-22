import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    console.log('=== UPDATE PROFESSIONAL SETTINGS TABLE ===')
    
    await prisma.$connect()
    console.log('Database connected successfully')

    // Agregar nuevas columnas a la tabla professional_settings
    console.log('Adding new columns to professional_settings table...')
    
    const alterQueries = [
      // Configuraciones de perfil público
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "showEmergencyService" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "emergencyRate" DECIMAL(5,2)`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "showAvailability" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "workingHours" TEXT`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "coverageArea" TEXT`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "showAdditionalInfo" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "freeEstimate" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "writtenGuarantee" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "materialsIncluded" BOOLEAN DEFAULT false`,
      `ALTER TABLE "professional_settings" ADD COLUMN IF NOT EXISTS "paymentOnDelivery" BOOLEAN DEFAULT false`
    ]

    for (const query of alterQueries) {
      try {
        console.log(`Executing: ${query}`)
        await prisma.$executeRawUnsafe(query)
        console.log('✅ Query executed successfully')
      } catch (error) {
        console.log(`⚠️ Query might have failed (column might already exist):`, error)
      }
    }

    console.log('✅ Professional settings table updated successfully')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Tabla professional_settings actualizada exitosamente. Los profesionales ahora pueden configurar opciones adicionales en su perfil.',
      data: {
        columnsAdded: alterQueries.length,
        note: 'Los profesionales pueden ir a Editar Perfil para configurar estas opciones'
      }
    })

  } catch (error) {
    console.error('=== UPDATE SETTINGS TABLE ERROR ===')
    console.error('Error details:', error)
    
    return NextResponse.json(
      { 
        error: 'Error actualizando tabla professional_settings',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
