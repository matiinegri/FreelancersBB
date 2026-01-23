import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { professionalId, settings, portfolio, name, phone, email, ...updateData } = body

    if (!professionalId) {
      return NextResponse.json({ error: "Professional ID required" }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      if (name || phone || email) {
        const professional = await tx.professional.findUnique({
          where: { id: professionalId },
          select: { userId: true }
        })

        if (!professional) {
          throw new Error("Professional not found")
        }

        const userUpdateData: any = {}
        if (name) userUpdateData.name = name
        if (phone) userUpdateData.phone = phone
        if (email) userUpdateData.email = email

        await tx.user.update({
          where: { id: professional.userId },
          data: userUpdateData
        })
      }

      const professionalUpdateData: any = {}

      if (updateData.description !== undefined) professionalUpdateData.description = updateData.description
      if (updateData.experience !== undefined) professionalUpdateData.experience = updateData.experience
      if (updateData.location !== undefined) professionalUpdateData.location = updateData.location

      // Update categories if provided
      if (updateData.categories !== undefined && Array.isArray(updateData.categories)) {
        await tx.professional.update({
          where: { id: professionalId },
          data: {
            categories: {
              set: updateData.categories.map((id: string) => ({ id }))
            }
          }
        })
      }
      if (settings) {
        professionalUpdateData.visibility = settings.visibility
        professionalUpdateData.allowDirectContact = settings.allowDirectContact
        professionalUpdateData.showLocation = settings.showLocation

      }

      if (portfolio !== undefined) {
        professionalUpdateData.portfolioData = JSON.stringify(portfolio)
      }

      if (Object.keys(professionalUpdateData).length > 0) {
        await tx.professional.update({
          where: { id: professionalId },
          data: professionalUpdateData
        })
      }

      return await tx.professional.findUnique({
        where: { id: professionalId },
        include: {
          user: {
            select: { id: true, name: true, email: true, phone: true }
          }
        }
      })
    })

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      professional: result
    })

  } catch (error) {
    console.error("Update error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
