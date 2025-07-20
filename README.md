# FreelancersBB - Plataforma de Servicios Técnicos en Bahía Blanca

## 🏗️ Visión del Proyecto

FreelancersBB es una plataforma digital que conecta profesionales de servicios técnicos (albañiles, plomeros, electricistas, gasistas, etc.) con clientes en Bahía Blanca, Argentina. El objetivo es crear un ecosistema local robusto que beneficie tanto a profesionales como a clientes, mientras genera múltiples fuentes de ingresos sostenibles.

## 💰 Modelo de Negocio

### Fuentes de Ingresos Principales:

1. **Membresías Premium ($500-2500/mes)**
   - Plan Básico: Gratis (funcionalidades limitadas)
   - Plan Premium: $1,500/mes (perfil destacado, prioridad en búsquedas)
   - Plan Profesional: $2,500/mes (todo lo anterior + promoción y manager personal)

2. **Comisiones por Trabajo Completado (3-5%)**
   - Solo se cobra cuando hay contratación confirmada
   - Sistema de verificación de trabajos completados

3. **Publicidad Local**
   - Banners de ferreterías y proveedores de materiales
   - Publicidad de herramientas y equipos
   - Promoción de cursos y certificaciones

4. **Servicios Adicionales**
   - Verificación de antecedentes: $200/verificación
   - Cursos online y certificaciones
   - Seguros para trabajos

### Proyección de Ingresos (Año 1):
- 50 profesionales Premium: $75,000/mes
- 20 profesionales Pro: $50,000/mes
- Comisiones: $30,000/mes (estimado)
- Publicidad: $20,000/mes
- **Total estimado: $175,000/mes** (año 1)

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 14 con TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Node.js con Prisma ORM
- **Base de Datos**: PostgreSQL
- **Autenticación**: NextAuth.js
- **Pagos**: MercadoPago (Argentina)
- **Comunicación**: WhatsApp Business API
- **Hosting**: Vercel (frontend) + Railway (backend)
- **Email**: Resend o SendGrid

## 📋 Funcionalidades Principales

### Para Clientes:
- ✅ Búsqueda de profesionales por categoría y ubicación
- ✅ Solicitud de servicios con descripción detallada
- ✅ Sistema de reseñas y calificaciones
- ✅ Contacto directo vía WhatsApp/teléfono
- ⏳ Sistema de presupuestos y propuestas
- ⏳ Seguimiento de trabajos en progreso

### Para Profesionales:
- ✅ Registro con verificación de identidad
- ✅ Perfil profesional con portfolio
- ✅ Gestión de disponibilidad
- ⏳ Dashboard con estadísticas
- ⏳ Notificaciones de nuevas solicitudes
- ⏳ Sistema de pagos integrado

### Para Administradores:
- ⏳ Panel de administración completo
- ⏳ Verificación de profesionales
- ⏳ Gestión de disputas
- ⏳ Analytics y reportes
- ⏳ Gestión de contenido

## 🗄️ Estructura de la Base de Datos

### Modelos Principales:
- **Users**: Información básica de usuarios
- **Professionals**: Perfiles de profesionales
- **Categories**: Categorías de servicios
- **ServiceRequests**: Solicitudes de trabajo
- **Proposals**: Propuestas de profesionales
- **Contracts**: Contratos activos
- **Reviews**: Reseñas y calificaciones
- **Portfolio**: Trabajos realizados

## 🚀 Instalación y Configuración

### Prerrequisitos:
- Node.js 18+
- PostgreSQL
- Git

### Pasos de instalación:

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/paginaFreelancers.git
cd paginaFreelancers
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env.local
# Editar .env.local con tus configuraciones
```

4. **Configurar base de datos**
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

5. **Ejecutar en desarrollo**
```bash
npm run dev
```

## 📱 Estructura de Páginas

- `/` - Landing page principal
- `/profesionales` - Búsqueda de profesionales
- `/servicios` - Solicitar un servicio
- `/registro-profesional` - Registro para profesionales
- `/dashboard` - Panel de usuario (próximo)
- `/admin` - Panel administrativo (próximo)

## 🎯 Estrategia de Lanzamiento

### Fase 1 (Meses 1-2): MVP
- ✅ Landing page y páginas principales
- ⏳ Sistema de registro básico
- ⏳ Base de datos funcional
- ⏳ 10-20 profesionales beta

### Fase 2 (Meses 3-4): Funcionalidades Core
- ⏳ Sistema de pagos
- ⏳ Notificaciones WhatsApp
- ⏳ Verificación de profesionales
- ⏳ 50+ profesionales activos

### Fase 3 (Meses 5-6): Escalamiento
- ⏳ App móvil (React Native)
- ⏳ Programa de referidos
- ⏳ Marketing digital intensivo
- ⏳ Expansión a ciudades cercanas

## 📈 Métricas Clave (KPIs)

- **Profesionales activos**: Objetivo 100 en 6 meses
- **Solicitudes mensuales**: Objetivo 500 en 6 meses
- **Tasa de conversión**: 15-20% de solicitudes a contratos
- **Retención de profesionales**: 80%+ mensual
- **NPS (Net Promoter Score)**: 50+

## 🔧 Comandos de Desarrollo

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Iniciar en producción
npm start

# Linting
npm run lint

# Base de datos
npx prisma studio        # Interface visual
npx prisma generate      # Generar cliente
npx prisma db push       # Aplicar cambios
npx prisma db seed       # Poblar datos iniciales
```

## 📞 Contacto y Soporte

- **Email**: info@freelancersbb.com
- **WhatsApp**: +54 291 XXXX-XXXX
- **Dirección**: Bahía Blanca, Buenos Aires

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

**¡Construyendo el futuro de los servicios técnicos en Bahía Blanca! 🏗️⚡🔧**
