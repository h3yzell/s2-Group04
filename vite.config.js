import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Group project v1.1 · Setup lead 2415845

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Used Lab 10's ReloadPrompt? Use 'prompt' and keep <ReloadPrompt /> in Layout.
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'CampusEats · s2-XORed',
        short_name: 'CampusEats',
        description: 'Pre-order food from IIUM mahallah shops.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        icons: [
          { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512x512.png', sizes: '512x512',
            type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache: every built file, so the app shell opens offline
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // Any page URL (/vendor/abc, /orders) opens offline from index.html...
        navigateFallback: '/index.html',
        // ...except /__/auth/ (Firebase Hosting): Google sign-in needs the network
        navigateFallbackDenylist: [/^\/__\//],
        // Each urlPattern is copied into sw.js as text: write it in full.
        // The FIRST route that matches wins, so member routes come first.
        runtimeCaching: [
          // One slot per member: paste your route under your own line.

          // ── Feature: Opening hours and sold out · owner 2415845 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/opening-hours.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'opening-hours-data' },
          },

          // ── Feature: Ratings and reviews · owner 2410063 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/reviews.json',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'reviews-data',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },

          // ── Feature: Favourites · owner 2417035 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/favourites.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'favourites-data' },
          },

          // ── Feature: Promotions · owner 2410997 ──
         {
            urlPattern: ({ url }) => url.pathname === '/data/promos.json',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'promotions-data',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ── Feature: Allergen and halal info · owner 2410233 ──
          {
            urlPattern: ({ url }) => url.pathname.includes('/allergens'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'allergen-halal-data',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },

          // ── App: menu photos (links to other sites) · Setup lead ──
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
