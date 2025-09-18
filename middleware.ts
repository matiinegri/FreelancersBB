import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Rutas que requieren autenticación
const protectedRoutes = [
  '/dashboard',
  '/oportunidades',
  '/mensajes',
  '/estadisticas',
  '/configuracion',
  '/solicitar-servicio'
]

// Rutas que requieren ser profesional
const professionalRoutes = [
  '/dashboard',
  '/oportunidades',
  '/mensajes',
  '/estadisticas'
]

// Rutas que requieren ser cliente
const clientRoutes = [
  '/solicitar-servicio'
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Verificar si la ruta requiere autenticación
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (isProtectedRoute) {
    // En un middleware real, verificarías el token JWT
    // Por ahora, solo redirigimos a login si no hay headers de autenticación
    const authHeader = request.headers.get('authorization')
    const userIdCookie = request.cookies.get('userId')
    
    // Si no hay autenticación, redirigir a login
    if (!authHeader && !userIdCookie) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
    
    // Verificar roles específicos (esto se implementaría mejor con JWT)
    const userRole = request.cookies.get('userRole')?.value
    
    if (professionalRoutes.some(route => pathname.startsWith(route))) {
      if (userRole !== 'PROFESSIONAL') {
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }
    
    if (clientRoutes.some(route => pathname.startsWith(route))) {
      if (userRole !== 'CLIENT') {
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
