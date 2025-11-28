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

        if (chat) {
            // Mark messages as read where the sender is NOT the current user
            await prisma.message.updateMany({
                where: {
                    chatId: chatId,
                    senderId: { not: userId },
                    read: false
                },
                data: {
                    read: true
                }
            })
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
            include: {
                professional: {
                    include: {
                        settings: true,
                        user: true
                    }
                },
                messages: {
                    take: 1 // Check if there are any messages
                }
            }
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

        // Logic for notifications and auto-reply
        // Only if the sender is the client (sending TO the professional)
        if (chat.clientId === userId) {
            const settings = chat.professional.settings

            if (settings) {
                // 1. Email Notification
                if (settings.emailNotifications) {
                    const emailToSend = settings.notificationEmail || chat.professional.user.email
                    console.log(`[MOCK EMAIL] Sending new message notification to ${emailToSend}`)
                    // Here you would call your email service
                }

                // 2. Auto Reply
                // Check if this is the first message in the chat (excluding the one just created, or check if chat.messages was empty before)
                // Since we fetched take: 1, if length is 0, it was empty.
                // Wait, if we just created the message, it might affect the count if we query again, but here we use the 'chat' object fetched BEFORE creation.
                // However, 'chat.messages' might include the new one if we fetched it after? No, we fetched before.
                // But wait, if the chat was just created via 'professionalId' block, it has no messages.
                // If the user sends a message, chat.messages.length will be 0.

                const isFirstMessage = chat.messages.length === 0

                if (settings.autoReply && settings.autoReplyMessage && isFirstMessage) {
                    console.log(`[AUTO REPLY] Sending auto reply from ${chat.professional.userId}`)
                    await prisma.message.create({
                        data: {
                            chatId,
                            senderId: chat.professional.userId,
                            content: settings.autoReplyMessage
                        }
                    })
                }
            }
        }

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
