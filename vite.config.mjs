import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { extensions, ember } from '@embroider/vite';
import { babel } from '@rollup/plugin-babel';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Where the site lives on its host: / locally, /boedeli-im-sac/ on
  // GitHub Pages (BASE_PATH, set by .github/workflows/pages.yml)
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    ember(),
    babel({
      babelHelpers: 'runtime',
      extensions,
    }),
    tailwindcss(),
    // Installable, works offline, and updates itself: a new release takes
    // over and reloads the app (app/pwa.ts checks for one daily)
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      // Icons from pwa-assets.config.mjs; index.html has its own head links
      pwaAssets: {
        config: true,
        overrideManifestIcons: true,
        includeHtmlHeadLinks: false,
        injectThemeColor: false,
      },
      manifest: {
        name: 'Bödeli im SAC: Touren der SAC Sektion Interlaken',
        short_name: 'Bödeli im SAC',
        description:
          'Alle Touren und Anlässe der SAC Sektion Interlaken: finden, merken, in den Kalender.',
        lang: 'de',
        theme_color: '#e0f2fe',
        background_color: '#fafaf9',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        categories: ['sports', 'lifestyle'],
      },
      workbox: {
        // The app, its translations and the icons; the fonts come on first
        // use, the events from the network when there is one
        globPatterns: ['**/*.{js,css,html,svg,png,ico,txt}'],
        globIgnores: ['data/**', 'calendar/**'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // A new release takes over at once (then the page reloads itself)
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            // The events: fresh when online, the last ones when not
            urlPattern: ({ url }) => url.pathname.endsWith('/data/events.json'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'events',
              networkTimeoutSeconds: 5,
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: {
              cacheName: 'fonts',
              expiration: { maxEntries: 60, maxAgeSeconds: 365 * 24 * 3600 },
            },
          },
        ],
      },
    }),
  ],
});
