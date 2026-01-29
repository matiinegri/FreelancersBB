import { Header } from '@/components/Header'

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <div className="max-w-4xl mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Política de Privacidad</h1>

                <div className="bg-white rounded-lg shadow-sm p-8 space-y-6 text-gray-700">
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Información que Recopilamos</h2>
                        <p>Recopilamos información que nos proporcionas directamente, como nombre, correo electrónico, número de teléfono y datos de perfil profesional.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Uso de la Información</h2>
                        <p>Utilizamos tu información para:</p>
                        <ul className="list-disc pl-5 space-y-2 mt-2">
                            <li>Facilitar la conexión entre clientes y profesionales.</li>
                            <li>Mejorar y personalizar nuestros servicios.</li>
                            <li>Enviar notificaciones importantes sobre tu cuenta o servicios.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Compartir Información</h2>
                        <p>No vendemos tu información personal. Solo compartimos datos necesarios (como contacto) entre cliente y profesional una vez que se inicia una solicitud de servicio.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Seguridad</h2>
                        <p>Implementamos medidas de seguridad razonables para proteger tu información contra acceso no autorizado, alteración o destrucción.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Contacto</h2>
                        <p>Si tienes preguntas sobre esta política, contáctanos a través de nuestro formulario de ayuda o al correo freelancersbb1@gmail.com.</p>
                    </section>

                    <p className="text-sm text-gray-500 mt-8">Última actualización: Noviembre 2025</p>
                </div>
            </div>
        </div>
    )
}
