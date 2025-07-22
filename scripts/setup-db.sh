#!/bin/bash

echo "🚀 Ejecutando migraciones de Prisma..."

# Generar el cliente de Prisma
npx prisma generate

# Ejecutar migraciones (crear tablas)
npx prisma db push

# Verificar que las tablas se crearon
npx prisma db seed

echo "✅ Base de datos configurada exitosamente!"
