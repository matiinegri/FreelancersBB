import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://freelancersbb.com' // Cambiar por tu dominio real
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard/',
        '/api/',
        '/admin/',
        '/configuracion/',
        '/mensajes/',
        '/estadisticas/',
        '/oportunidades/',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
