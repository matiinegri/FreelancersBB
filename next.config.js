/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'res.cloudinary.com'],
  },
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    // NEXTAUTH_SECRET must be set in environment variables - no fallback for security
  },
}

module.exports = nextConfig
