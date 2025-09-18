# 🚀 Guía de Deploy - FreelancersBB

## Preparación para Producción

### 1. Configuración de Variables de Entorno

Crear archivo `.env.local` con:

```bash
DATABASE_URL="file:./dev.db"  # O tu URL de PostgreSQL en producción
NEXTAUTH_SECRET="tu-secret-key-super-seguro"
NEXTAUTH_URL="https://tu-dominio.com"
NEXT_PUBLIC_APP_URL="https://tu-dominio.com"
```

### 2. Base de Datos

#### Para SQLite (desarrollo/testing):
```bash
npx prisma db push
npm run db:seed
```

#### Para PostgreSQL (producción):
```bash
# Actualizar DATABASE_URL en .env
# Ejemplo: postgresql://user:password@host:5432/database
npx prisma generate
npx prisma db push
npm run db:seed
```

### 3. Build y Test

```bash
# Limpiar cache
rm -rf .next

# Instalar dependencias
npm ci

# Generar Prisma
npx prisma generate

# Build
npm run build

# Test local
npm start
```

## Opciones de Deploy

### Option 1: Vercel (Recomendado)

1. Conectar repositorio en Vercel
2. Configurar variables de entorno en dashboard
3. Deploy automático

### Option 2: Railway

1. Crear proyecto en Railway
2. Conectar repositorio
3. Configurar PostgreSQL addon
4. Configurar variables de entorno

### Option 3: DigitalOcean App Platform

1. Crear app desde GitHub
2. Configurar base de datos PostgreSQL
3. Configurar variables de entorno

## Checklist Pre-Launch

### Código
- [ ] Eliminar todos los `console.log` de producción
- [ ] Reemplazar `alert()` con notificaciones elegantes
- [ ] Verificar que todas las rutas funcionen
- [ ] Test de registro/login
- [ ] Test de portfolio profesional
- [ ] Test de solicitud de servicios

### Base de Datos
- [ ] Migraciones aplicadas
- [ ] Datos iniciales (categorías) creados
- [ ] Backup configurado (si es producción)

### Seguridad
- [ ] NEXTAUTH_SECRET configurado
- [ ] URLs de producción en variables de entorno
- [ ] Middleware de autenticación funcionando

### Performance
- [ ] Build exitoso sin errores
- [ ] Imágenes optimizadas
- [ ] Archivos estáticos cacheados

### Contenido
- [ ] Textos revisados
- [ ] Información de contacto actualizada
- [ ] Links de WhatsApp con número real
- [ ] Email de contacto funcionando

## Post-Launch

### Monitoreo
- [ ] Google Analytics configurado
- [ ] Error logging (Sentry)
- [ ] Uptime monitoring

### Maintenance
- [ ] Backup automático de base de datos
- [ ] SSL certificado configurado
- [ ] Dominio propio configurado

### Marketing
- [ ] SEO básico implementado
- [ ] Meta tags configurados
- [ ] Sitemap generado

## Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Producción
npm start

# Base de datos
npm run db:reset       # Reset completo
npm run db:seed        # Solo datos iniciales
npx prisma studio      # Interface visual DB

# Debugging
npm run lint           # Verificar código
npm run type-check     # Verificar TypeScript
```

## Troubleshooting

### Error de Build
- Verificar TypeScript errors
- Verificar imports missing
- Limpiar .next folder

### Error de Base de Datos
- Verificar DATABASE_URL
- Verificar que Prisma client esté generado
- Ejecutar migraciones

### Error 500 en Producción
- Verificar variables de entorno
- Verificar logs del servidor
- Verificar conexión a base de datos

---

**Nota**: Esta documentación está diseñada para el estado actual del proyecto. Actualizar conforme se agreguen nuevas features.
