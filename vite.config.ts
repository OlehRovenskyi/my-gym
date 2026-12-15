import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({ base: '/my-gym/', plugins: [react(), VitePWA({ registerType: 'prompt', injectRegister: 'auto', manifest: { name: 'My Gym', short_name: 'My Gym', lang: 'uk', id: '/my-gym/', scope: '/my-gym/', start_url: '/my-gym/', display: 'standalone', background_color: '#101312', theme_color: '#101312', icons: [{ src: '/my-gym/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/my-gym/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] } })] })
