import { NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function POST() {
  try {
    console.log('Starting Prisma DB Push...')
    console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)
    
    // Ejecutar prisma db push para crear las tablas
    const { stdout, stderr } = await execAsync('npx prisma db push --force-reset')
    
    console.log('Prisma db push stdout:', stdout)
    if (stderr) {
      console.log('Prisma db push stderr:', stderr)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Tablas creadas exitosamente',
      output: stdout,
      errors: stderr || null
    })
  } catch (error) {
    console.error('Prisma db push error:', error)
    
    return NextResponse.json(
      { 
        error: 'Error creando tablas en la base de datos',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
