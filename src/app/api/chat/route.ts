import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
    const userId = request.headers.get('x-user-id')

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const chatId = searchParams.get('chatId')

    if (chatId) {
        const chat = await prisma.chat.findUnique({
            where: { id: chatId },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' }
                },
                client: {
                    select: { id: true, name: true, avatar: true }
                },
                professional: {
                    include: {
                        user: {
                            select: { id: true, name: true, avatar: true }
                        }
                    }
                }
            }
        })

        // Verify user is part of the chat
        if (chat && chat.clientId !== userId && chat.professional.userId !== userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        return NextResponse.json(chat)
    }

    // List all chats for user
    const chats = await prisma.chat.findMany({
        where: {
            OR: [
                { clientId: userId },
                { professional: { userId: userId } }
            ]
        },
        include: {
            messages: {
                orderBy: { createdAt: 'desc' },
                take: 1
            },
            client: {
                select: { id: true, name: true, avatar: true }
            },
            professional: {
                include: {
                    user: {
                        select: { id: true, name: true, avatar: true }
                    }
                }
            }
        }
    })

    return NextResponse.json(chats)
}

export async function POST(request: NextRequest) {
    const userId = request.headers.get('x-user-id')

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { professionalId, content, chatId } = body

    if (chatId && content) {
        // Verify user is part of the chat
        const chat = await prisma.chat.findUnique({
            where: { id: chatId },
            include: { professional: true }
        })

        if (!chat || (chat.clientId !== userId && chat.professional.userId !== userId)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Send message
        const message = await prisma.message.create({
            data: {
                chatId,
                senderId: userId,
                content
            }
        })
        return NextResponse.json(message)
    }

    if (professionalId) {
        // Create new chat
        let chat = await prisma.chat.findFirst({
            where: {
                clientId: userId,
                professionalId
            }
        })

        if (!chat) {
            chat = await prisma.chat.create({
                data: {
                    clientId: userId,
                    professionalId
                }
            })
        }

        return NextResponse.json(chat)
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
}
