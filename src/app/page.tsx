import { ArrowRight, ClipboardList, House, MapPin, Search, Wrench } from 'lucide-react'
import Link from 'next/link'
import { CategoriesSection } from '@/components/CategoriesSection'
import { Header } from '@/components/Header'

const footer = [
  ['Para vecinos', [['Buscar profesionales', '/profesionales'], ['Publicar una solicitud', '/servicios'], ['Cómo funciona', '/como-funciona']]],
  ['Para profesionales', [['Crear un perfil', '/registro-profesional'], ['Ver planes', '/planes']]],
  ['FreelancersBB', [['Centro de ayuda', '/ayuda'], ['Blog', '/blog'], ['Términos', '/terminos'], ['Privacidad', '/privacidad']]],
] as const

export default function HomePage() {
  return (
    <div className="fbb-home">
      <Header />
      <main id="contenido">
        <section className="fbb-hero">
          <div className="fbb-wrap fbb-hero-grid">
            <div>
              <div className="fbb-kicker"><MapPin size={15} aria-hidden="true" /> BAHÍA BLANCA, ARGENTINA</div>
              <h1>Tu próximo arreglo <em>empieza acá.</em></h1>
              <p className="fbb-intro">Encontrá plomeros, electricistas, gasistas y otros profesionales de Bahía Blanca. Elegí a quién contactar o publicá lo que necesitás.</p>
              <div className="fbb-actions">
                <Link href="/profesionales" className="fbb-btn fbb-primary"><Search size={19} aria-hidden="true" /> Buscar profesionales</Link>
                <Link href="/servicios" className="fbb-btn fbb-secondary"><ClipboardList size={19} aria-hidden="true" /> Publicar una solicitud</Link>
              </div>
              <Link href="/registro-profesional" className="fbb-quiet">¿Ofrecés un servicio? Creá tu perfil <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="fbb-blueprint" aria-hidden="true">
              <span className="fbb-plan-label">01 / OFICIOS DE BAHÍA</span>
              <svg viewBox="0 0 380 310" fill="none" role="presentation">
                <path d="M46 252H334M46 66H334M79 39V273M300 39V273" stroke="currentColor" opacity=".27" strokeDasharray="4 7"/>
                <path d="M108 238V140L190 68L271 140V238H108Z" fill="#134b48" stroke="#a6ebba" strokeWidth="4" strokeLinejoin="round"/>
                <path d="M86 155L190 61L294 155M180 238V179H219V238M130 162H162V194H130ZM229 162H254V194H229Z" stroke="#a6ebba" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M79 278H300M79 272V284M300 272V284M326 66V252M320 66H332M320 252H332" stroke="#a6ebba" opacity=".65"/>
                <circle cx="79" cy="66" r="5" fill="#d1fc9a"/><circle cx="300" cy="252" r="5" fill="#d1fc9a"/>
                <path d="M174 125H206M190 109V141" stroke="#d1fc9a" strokeWidth="3" strokeLinecap="round"/>
              </svg>
              <span className="fbb-plan-caption"><House size={15} /> Arreglos, instalaciones y mantenimiento</span>
            </div>
          </div>
        </section>

        <CategoriesSection />

        <section className="fbb-wrap fbb-paths" aria-labelledby="fbb-path-title">
          <span className="fbb-kicker">DOS MANERAS DE EMPEZAR</span>
          <h2 id="fbb-path-title">Resolvelo a tu manera.</h2>
          <div className="fbb-path-grid">
            <article><Search size={24} aria-hidden="true"/><h3>Elegí a quién contactar</h3><p>Filtrá por oficio o zona, mirá los perfiles y contactá directamente a quien se ajuste a lo que buscás.</p><Link href="/profesionales" className="fbb-quiet">Explorar perfiles <ArrowRight size={16}/></Link></article>
            <article><ClipboardList size={24} aria-hidden="true"/><h3>Contá qué necesitás</h3><p>Describí el trabajo en una solicitud para que profesionales interesados puedan contactarte.</p><Link href="/servicios" className="fbb-quiet">Crear una solicitud <ArrowRight size={16}/></Link></article>
          </div>
          <p className="fbb-note">Antes de contratar, consultá referencias, pedí un presupuesto y verificá la matrícula si el trabajo la requiere.</p>
        </section>
        <section className="fbb-wrap fbb-pro">
          <div><span className="fbb-kicker"><Wrench size={15} aria-hidden="true" /> PARA PROFESIONALES</span><h2>Mostrá lo que sabés hacer.</h2><p>Creá tu perfil y encontrá solicitudes de vecinos de Bahía Blanca.</p></div>
          <Link href="/registro-profesional" className="fbb-btn fbb-primary">Ofrecer mis servicios <ArrowRight size={18}/></Link>
        </section>
      </main>
      <footer className="fbb-footer">
        <div className="fbb-wrap fbb-footer-grid">
          <div><strong>FreelancersBB</strong><p>Servicios y oficios de Bahía Blanca.</p></div>
          {footer.map(([name, links]) => <div key={name}><h2>{name}</h2><ul>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></div>)}
        </div>
      </footer>
    </div>
  )
}
