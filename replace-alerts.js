// Script para reemplazar todos los alerts por notificaciones

const fs = require('fs')
const path = require('path')

const replacements = [
  { from: "alert('Error: ID del profesional no encontrado')", to: "showError('Error: ID del profesional no encontrado')" },
  { from: "alert('Información actualizada exitosamente')", to: "showSuccess('Información actualizada exitosamente')" },
  { from: "alert('Error al actualizar la información')", to: "showError('Error al actualizar la información')" },
  { from: "alert('Error al guardar los cambios')", to: "showError('Error al guardar los cambios')" },
  { from: "alert('Trabajo agregado. Recuerda guardar los cambios.')", to: "showInfo('Trabajo agregado. Recuerda guardar los cambios.')" },
  { from: "alert('Por favor completa todos los campos')", to: "showError('Por favor completa todos los campos')" },
  { from: "alert('Trabajo eliminado. Recuerda guardar los cambios.')", to: "showInfo('Trabajo eliminado. Recuerda guardar los cambios.')" },
  { from: "alert('Error: No se encontró el ID del profesional. Por favor recarga la página.')", to: "showError('Error: No se encontró el ID del profesional. Por favor recarga la página.')" },
  { from: "alert('Portfolio guardado exitosamente')", to: "showSuccess('Portfolio guardado exitosamente')" },
  { from: "alert('Error al guardar el portfolio: ' + (error instanceof Error ? error.message : 'Error desconocido'))", to: "showError('Error al guardar el portfolio: ' + (error instanceof Error ? error.message : 'Error desconocido'))" },
  { from: "alert('Configuraciones guardadas exitosamente')", to: "showSuccess('Configuraciones guardadas exitosamente')" },
  { from: "alert('Error al guardar las configuraciones')", to: "showError('Error al guardar las configuraciones')" }
]

function replaceInFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8')
    let modified = false
    
    replacements.forEach(replacement => {
      if (content.includes(replacement.from)) {
        content = content.replaceAll(replacement.from, replacement.to)
        modified = true
      }
    })
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8')
      console.log(`✅ Updated: ${filePath}`)
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message)
  }
}

// Procesar archivo
const editProfilePath = path.join(__dirname, 'src/app/dashboard/editar-perfil/page.tsx')
replaceInFile(editProfilePath)

console.log('🎉 All alerts replaced!')
