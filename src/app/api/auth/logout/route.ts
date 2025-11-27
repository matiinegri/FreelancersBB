import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  // En una implementación con JWT, aquí invalidarías el token
  // Por ahora solo devolvemos éxito ya que el logout se maneja en el frontend

  const response = NextResponse.json({ message: 'Logout exitoso' })

  // Limpiar cookies
  response.cookies.delete('userId')
  response.cookies.delete('userRole')

  return response
}
