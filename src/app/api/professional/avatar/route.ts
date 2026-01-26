import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { saveFile } from "@/lib/storage"

// POST: Upload or update profile photo
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const userId = formData.get('userId') as string
        const photo = formData.get('photo') as File | null

        if (!userId) {
            return NextResponse.json(
                { error: "userId es requerido" },
                { status: 400 }
            )
        }

        if (!photo) {
            return NextResponse.json(
                { error: "Imagen es requerida" },
                { status: 400 }
            )
        }

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId }
        })

        if (!user) {
            return NextResponse.json(
                { error: "Usuario no encontrado" },
                { status: 404 }
            )
        }

        // Upload photo to Cloudinary
        const photoUrl = await saveFile(photo, 'profile-photos')

        // Update user avatar
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatar: photoUrl },
            select: { id: true, avatar: true }
        })

        return NextResponse.json({
            success: true,
            message: "Foto de perfil actualizada",
            avatar: updatedUser.avatar
        })

    } catch (error) {
        console.error("Error uploading avatar:", error)
        return NextResponse.json(
            { error: "Error al subir la foto de perfil" },
            { status: 500 }
        )
    }
}

// DELETE: Remove profile photo
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')

        if (!userId) {
            return NextResponse.json(
                { error: "userId es requerido" },
                { status: 400 }
            )
        }

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId }
        })

        if (!user) {
            return NextResponse.json(
                { error: "Usuario no encontrado" },
                { status: 404 }
            )
        }

        // Remove avatar by setting to null
        await prisma.user.update({
            where: { id: userId },
            data: { avatar: null }
        })

        return NextResponse.json({
            success: true,
            message: "Foto de perfil eliminada"
        })

    } catch (error) {
        console.error("Error removing avatar:", error)
        return NextResponse.json(
            { error: "Error al eliminar la foto de perfil" },
            { status: 500 }
        )
    }
}
