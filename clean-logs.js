// Script para limpiar console.logs de desarrollo

const fs = require('fs')
const path = require('path')

function cleanConsoleLogsFromFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8')
    let modified = false
    
    // Patrones a eliminar
    const patterns = [
      /console\.log\('=== DEBUG.*?==='\)/g,
      /console\.log\('.*?:', .*?\)/g,
      /console\.log\('Loading profile for userId:', userId\)/g,
      /console\.log\('Profile response status:', .*?\)/g,
      /console\.log\('Profile data received:', .*?\)/g,
      /console\.log\('Extracted professionalId:', .*?\)/g,
      /console\.log\('Set professionalId to:', .*?\)/g,
      /console\.log\('No professionalId found in profile data'\)/g,
      /console\.log\('Current step:', step\)/g,
      /console\.log\('Form data:', formData\)/g
    ]
    
    patterns.forEach(pattern => {
      if (pattern.test(content)) {
        content = content.replace(pattern, '')
        modified = true
      }
    })
    
    // Limpiar líneas vacías múltiples
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n')
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8')
      console.log(`✅ Cleaned console.logs from: ${filePath}`)
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message)
  }
}

// Archivos a limpiar
const filesToClean = [
  'src/app/dashboard/editar-perfil/page.tsx',
  'src/app/registro-profesional/page.tsx'
]

filesToClean.forEach(file => {
  const fullPath = path.join(__dirname, file)
  if (fs.existsSync(fullPath)) {
    cleanConsoleLogsFromFile(fullPath)
  }
})

console.log('🎉 Console.logs cleaned!')
