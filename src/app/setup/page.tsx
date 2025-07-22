'use client'

import { useState } from 'react'

export default function SetupPage() {
  const [status, setStatus] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const setupDatabase = async () => {
    setLoading(true)
    setStatus('Iniciando configuración de base de datos...')
    
    try {
      // Paso 1: Crear esquema completo de la base de datos
      setStatus('Paso 1/3: Creando esquema de base de datos...')
      const schemaResponse = await fetch('/api/setup/schema', { method: 'POST' })
      const schemaResult = await schemaResponse.json()
      
      if (!schemaResponse.ok) {
        throw new Error(schemaResult.error || 'Error creando esquema: ' + (schemaResult.details || ''))
      }
      
      setStatus('Paso 2/3: Verificando conexión a la base de datos...')
      
      // Paso 2: Verificar conexión (opcional - no fallar si hay error)
      try {
        const migrateResponse = await fetch('/api/setup/migrate', { method: 'POST' })
        const migrateResult = await migrateResponse.json()
        
        if (migrateResponse.ok) {
          setStatus('Verificación exitosa. Paso 3/3: Poblando base de datos...')
        } else {
          setStatus('Verificación con warnings. Paso 3/3: Poblando base de datos...')
          console.warn('Migration verification failed:', migrateResult)
        }
      } catch (verifyError) {
        console.warn('Verification step failed, but continuing:', verifyError)
        setStatus('Saltando verificación. Paso 3/3: Poblando base de datos...')
      }
      
      // Paso 3: Poblar con datos de prueba
      const seedResponse = await fetch('/api/setup/seed', { method: 'POST' })
      const seedResult = await seedResponse.json()
      
      if (!seedResponse.ok) {
        throw new Error(seedResult.error || 'Error poblando datos: ' + (seedResult.details || ''))
      }
      
      setStatus('✅ Base de datos configurada exitosamente! Ahora puedes usar el login y registro.')
      
    } catch (error) {
      console.error('Setup error:', error)
      setStatus(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">Configurar Base de Datos</h1>
        
        <div className="mb-6">
          <p className="text-gray-600 mb-4">
            Ejecuta este proceso una sola vez para configurar las tablas y datos de prueba.
          </p>
          
          {status && (
            <div className="bg-gray-50 p-3 rounded mb-4">
              <p className="text-sm">{status}</p>
            </div>
          )}
        </div>
        
        <button 
          onClick={setupDatabase}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Configurando...' : 'Configurar Base de Datos'}
        </button>
      </div>
    </div>
  )
}
