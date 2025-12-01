import { ProfessionalProfileClient } from '@/components/ProfessionalProfileClient'

export async function generateMetadata({ params }: { params: { id: string } }) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/professional/${params.id}`)
    if (!response.ok) return { title: 'Profesional no encontrado - FreelancersBB' }

    const professional = await response.json()
    return {
      title: `${professional.name} - ${professional.categories} en Bahía Blanca`,
      description: `Contacta a ${professional.name} para trabajos de ${professional.categories}. Ver reseñas, experiencia y portfolio en FreelancersBB.`,
      openGraph: {
        title: `${professional.name} - ${professional.categories}`,
        description: professional.description,
      }
    }
  } catch (error) {
    return { title: 'FreelancersBB - Servicios Técnicos' }
  }
}

export default function ProfessionalProfilePage() {
  return <ProfessionalProfileClient />
}
