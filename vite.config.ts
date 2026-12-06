import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    // Installable home-screen app. We write the service worker ourselves
    // (src/sw.ts) so offline and push share one worker (docs/PLAN.md section 7).
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectRegister: false,
      manifest: {
        // Placeholder name and icon until we design them (README "Open decisions").
        name: 'Happy New Beer',
        short_name: 'Beer',
        description: 'How many beers we drink together this year.',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        // wav: the cheers sound (src/cling.ts), so it clinks offline too.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wav}'],
      },
    }),
  ],
  server: {
    // Lets a phone on the same Wi-Fi open the dev server (http://<laptop-ip>:5173).
    host: true,
  },
})
