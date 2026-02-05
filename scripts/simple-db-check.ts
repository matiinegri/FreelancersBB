
import { PrismaClient } from '@prisma/client'
import fs from 'fs'

const prisma = new PrismaClient()

async function main() {
    try {
        console.log('Attempting to connect to DB...')
        const count = await prisma.category.count()
        console.log(`Successfully connected! Found ${count} categories.`)
        fs.writeFileSync('db-check.log', `Success: Found ${count} categories.`)
    } catch (e: any) {
        console.error('Connection failed:', e)
        fs.writeFileSync('db-check.log', `Error: ${e.message}\nStack: ${e.stack}`)
    } finally {
        await prisma.$disconnect()
    }
}

main()
