import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../client/route'
import { prisma } from '@/lib/prisma'

// Mock prisma
vi.mock('@/lib/prisma', () => ({
    prisma: {
        user: {
            findUnique: vi.fn(),
            create: vi.fn(),
        },
        $disconnect: vi.fn(),
    },
}))

// Mock bcrypt
vi.mock('bcryptjs', () => ({
    default: {
        hash: vi.fn().mockResolvedValue('hashed_password'),
    },
}))

// Mock email service
vi.mock('@/lib/email', () => ({
    sendEmail: vi.fn(),
}))

describe('Client Registration API', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('registers a new client successfully', async () => {
        const body = {
            name: 'Test User',
            email: 'test@example.com',
            phone: '5491112345678',
            password: 'password123',
        }

        const request = new Request('http://localhost/api/register/client', {
            method: 'POST',
            body: JSON.stringify(body),
        })

        // Mock findUnique to return null (user doesn't exist)
        vi.mocked(prisma.user.findUnique).mockResolvedValue(null)
        // Mock create to return the created user
        vi.mocked(prisma.user.create).mockResolvedValue({
            id: '1',
            ...body,
            password: 'hashed_password',
            role: 'CLIENT',
            verified: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as any)

        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.user.email).toBe(body.email)
        expect(prisma.user.create).toHaveBeenCalled()
    })

    it('returns 400 if email already exists', async () => {
        const body = {
            name: 'Test User',
            email: 'existing@example.com',
            phone: '5491112345678',
            password: 'password123',
        }

        const request = new Request('http://localhost/api/register/client', {
            method: 'POST',
            body: JSON.stringify(body),
        })

        vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: '1', email: body.email } as any)

        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.error).toBe('Ya existe un usuario con este email')
    })

    it('returns 400 for invalid phone number', async () => {
        const body = {
            name: 'Test User',
            email: 'test@example.com',
            phone: '123', // Invalid
            password: 'password123',
        }

        const request = new Request('http://localhost/api/register/client', {
            method: 'POST',
            body: JSON.stringify(body),
        })

        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.error).toContain('celular argentino válido')
    })
})
