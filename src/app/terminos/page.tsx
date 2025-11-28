import { Header } from '@/components/Header'

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <div className="max-w-4xl mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Términos y Condiciones</h1>

                <div className="bg-white rounded-lg shadow-sm p-8 space-y-6 text-gray-700">
                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introducción</h2>
                        <p>Bienvenido a FreelancersBB. Al acceder y utilizar nuestro sitio web, aceptas cumplir con los siguientes términos y condiciones.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Uso de la Plataforma</h2>
                        <p>FreelancersBB actúa como un intermediario para conectar clientes con profesionales de servicios técnicos. No somos responsables directos de la calidad, seguridad o legalidad de los servicios prestados por los profesionales.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Registro de Usuarios</h2>
                        <p>Para utilizar ciertos servicios, debes registrarte. Te comprometes a proporcionar información veraz y mantenerla actualizada. Eres responsable de mantener la confidencialidad de tu cuenta.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Responsabilidades</h2>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Profesionales:</strong> Son responsables de cumplir con los trabajos acordados y mantener sus certificaciones al día.</li>
                            <li><strong>Clientes:</strong> Son responsables de verificar la idoneidad del profesional y realizar los pagos acordados.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Modificaciones</h2>
                        <p>Nos reservamos el derecho de modificar estos términos en cualquier momento. Las modificaciones entrarán en vigencia inmediatamente después de su publicación en el sitio.</p>
                    </section>

                    <p className="text-sm text-gray-500 mt-8">Última actualización: Noviembre 2025</p>
                </div>
            </div>
        </div>
    )
}
