import { v2 as cloudinary } from 'cloudinary'
import { writeFile, mkdir, unlink } from 'fs/promises'
import path from 'path'

// Configurar Cloudinary si las variables de entorno existen
const hasCloudinary = process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET

if (hasCloudinary) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    })
}

export async function saveFile(file: File, folder: string = 'uploads'): Promise<string> {
    const start = Date.now()
    const buffer = Buffer.from(await file.arrayBuffer())

    // Si Cloudinary está configurado, usarlo
    if (hasCloudinary) {
        console.log(`📤 Uploading to Cloudinary...`)
        return new Promise((resolve, reject) => {
            // Necesitamos escribir un archivo temporal para subirlo a Cloudinary, o usar stream
            // Para simplificar en Vercel (que tiene sistema de archivos de solo lectura excepto /tmp)
            // usamos upload_stream

            const uploadStream = cloudinary.uploader.upload_stream(
                { folder: `freelancers-bb/${folder}` },
                (error, result) => {
                    if (error) {
                        console.error('❌ Cloudinary upload failed:', error)
                        return reject(error)
                    }
                    if (!result) return reject(new Error('Upload failed'))
                    console.log(`✅ Upload info: ${Date.now() - start}ms`)
                    resolve(result.secure_url)
                }
            )

            uploadStream.write(buffer)
            uploadStream.end()
        })
    }

    // Fallback: Sistema de archivos local (Solo Desarrollo)
    if (process.env.NODE_ENV === 'production') {
        console.warn('⚠️ ADVERTENCIA: Usando sistema de archivos local en producción. Los archivos pueden perderse.')
    }

    const filename = `${Date.now()}_${file.name.replace(/\s/g, '_')}`
    const uploadDir = path.join(process.cwd(), 'public', folder)

    try {
        await mkdir(uploadDir, { recursive: true })
    } catch (e) {
        // Ignorar si ya existe
    }

    const filepath = path.join(uploadDir, filename)
    await writeFile(filepath, buffer)

    console.log(`✅ File saved locally: ${Date.now() - start}ms`)
    return `/${folder}/${filename}`
}
