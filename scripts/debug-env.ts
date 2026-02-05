
import dotenv from 'dotenv';
import path from 'path';

// Manually load .env first to emulate what should happen
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
// Then try to load .env.local to see if it overrides (dotenv doesn't overwrite by default, but let's see what happens if we check process.env)

console.log('--- DEBUG ENV ---');
console.log('DATABASE_URL:', process.env.DATABASE_URL);
console.log('DIRECT_URL:', process.env.DIRECT_URL);

// Check if .env.local exists and read it manually to see if I truly commented it out
const fs = require('fs');
try {
    const localEnv = fs.readFileSync(path.resolve(process.cwd(), '.env.local'), 'utf-8');
    console.log('--- .env.local CONTENT ---');
    console.log(localEnv);
} catch (e) {
    console.log('.env.local not found');
}
