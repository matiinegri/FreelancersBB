#!/bin/bash

echo "🚀 Setup FreelancersBB for Production"
echo "===================================="

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm ci --production

# Generar Prisma Client
echo "🔧 Generando Prisma Client..."
npx prisma generate

# Ejecutar migraciones
echo "🗄️  Ejecutando migraciones de base de datos..."
npx prisma db push

# Crear datos iniciales
echo "🌱 Creando datos iniciales..."
npm run db:seed

# Construir aplicación
echo "🏗️  Construyendo aplicación..."
npm run build

echo ""
echo "✅ Setup completado!"
echo ""
echo "Para iniciar en producción:"
echo "npm start"
echo ""
echo "Para desarrollo:"
echo "npm run dev"
