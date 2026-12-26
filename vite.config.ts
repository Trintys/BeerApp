import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA, type ManifestOptions } from 'vite-plugin-pwa'

// Placeholder name and icon until we design them (README "Open decisions").
const manifest: Partial<ManifestOptions> = {
  name: 'Happy New Beer',
  short_name: 'Beer',
  description: 'How many beers we drink together this year.',
  theme_color: '#ffffff',
  background_color: '#ffffff',
  display: 'standalone',
  // Chrome only offers to install with a start_url (web.dev "install criteria").
  start_url: '/',
  // One app identity whichever invite link it was installed from.
  id: '/',
  icons: [
    { src: '/icons/icon-cheers-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-cheers-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/icon-cheers-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}

/**
 * Writes the two manifests. The HTML links neither: src/lib/manifest.ts adds
 * the right one by script, because an iPhone keeps the first link it reads.
 * The iPhone's copy has no start_url, so a home-screen icon opens the address
 * it was added from: added from the invite link, it keeps the code (README
 * "Joining").
 */
function manifests(): Plugin {
  return {
    name: 'happy-new-beer:manifests',
    generateBundle() {
      const full = { lang: 'en', scope: '/', ...manifest }
      const { start_url: _dropped, ...apple } = full
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(full) })
      this.emitFile({ type: 'asset', fileName: 'manifest-apple.webmanifest', source: JSON.stringify(apple) })
    },
  }
}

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
      // Ours (below): the plugin would write its link into the HTML.
      manifest: false,
      injectManifest: {
        // wav: the cheers sound (src/cling.ts), so it clinks offline too.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wav,webmanifest}'],
      },
    }),
    manifests(),
  ],
  server: {
    // Lets a phone on the same Wi-Fi open the dev server (http://<laptop-ip>:5173).
    host: true,
  },
})
