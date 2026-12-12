import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Tayang di https://owenwattimena.github.io/famfancy/
export default defineConfig({
  base: '/famfancy/',
  plugins: [
    svelte(),
    VitePWA({
      // 'prompt': versi baru tidak pernah dipasang di tengah game (ARSITEKTUR §12).
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'FamFancy',
        short_name: 'FamFancy',
        description: 'Family • Fun • Fellowship. Kumpulan permainan untuk kumpul keluarga saat Natal dan Paskah.',
        lang: 'id',
        start_url: '/famfancy/',
        scope: '/famfancy/',
        display: 'standalone',
        background_color: '#FBF6EC',
        theme_color: '#1F5E3B',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Font di-host sendiri (woff2) supaya tetap tampil saat offline.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3}'],
      },
    }),
  ],
})
