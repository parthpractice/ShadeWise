import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: false },
  preview: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
      'X-Frame-Options': 'DENY',
    },
  },
})
