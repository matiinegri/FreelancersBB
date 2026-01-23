import { X, Mail, MessageCircle } from 'lucide-react'

interface HelpPanelProps {
    isOpen: boolean
    onClose: () => void
}

export function HelpPanel({ isOpen, onClose }: HelpPanelProps) {
    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 flex justify-between items-center">
                    <h3 className="text-white text-xl font-bold">Centro de Ayuda</h3>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <p className="text-gray-600 text-center text-lg">
                        ¿Necesitas asistencia?
                        <br />
                        <span className="text-sm">Elige tu medio de contacto preferido</span>
                    </p>

                    <div className="space-y-4">
                        <a
                            href="https://wa.me/549XXXXXXXXXX"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-3 w-full bg-[#25D366] text-white py-4 px-6 rounded-xl hover:bg-[#20bd5a] transition-all hover:scale-[1.02] shadow-lg shadow-green-500/20 font-semibold group"
                        >
                            <MessageCircle size={24} className="group-hover:animate-bounce" />
                            WhatsApp
                        </a>

                        <a
                            href="https://mail.google.com/mail/?view=cm&fs=1&to=freelancersbb1@gmail.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-3 w-full bg-white border-2 border-gray-100 text-gray-700 py-4 px-6 rounded-xl hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600 transition-all hover:scale-[1.02] font-semibold group"
                        >
                            <Mail size={24} className="group-hover:text-blue-600" />
                            Enviar Correo
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}
