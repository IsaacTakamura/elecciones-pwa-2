//src/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate', // Se actualiza automáticamente
      injectRegister: 'auto', // Inyecta automáticamente el registro del SW
      devOptions: {
        enabled: true, // Habilita PWA en desarrollo
        type: 'module', // Usa módulos ES en desarrollo
        navigateFallback: 'index.html',
      },
      includeAssets: ['favicon.ico', '192x192.png', '512x512.png'],

      // 1. Configuración del Manifest (Web App Manifest)
      // Esto crea el 'manifest.webmanifest'
      manifest: {
        name: 'Tu Voto Manda 2026',
        short_name: 'Elecciones',
        description: 'Aplicación para información electoral y candidatos',
        theme_color: '#15376a', // Color de la barra de título
        background_color: '#ffffff',
        display: 'standalone', // Hace que se vea como una app nativa
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        id: '/',
        icons: [
          {
            src: '/192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },

      // 2. Configuración del Service Worker (Para Offline)
      workbox: {
        // Esto cacheará los assets de tu app (JS, CSS, HTML, imágenes)
        // Tu app funcionará offline (el "App Shell")
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,ttf,eot}'],
        globIgnores: [
          '**/node_modules/**/*',
          'sw.js',
          'workbox-*.js',
        ],
        // ESTRATEGIA PARA DATOS OFFLINE (API de Supabase)
        // Esto es clave: cacheamos las peticiones a la API.
        runtimeCaching: [
          {
            // Cachear las peticiones a la API de Supabase
            urlPattern: new RegExp('^https://.*\\.supabase\\.co/rest/v1/.*'),

            // Estrategia: StaleWhileRevalidate
            // 1. Intenta buscar datos frescos (Network).
            // 2. Si está offline, sirve desde el Cache.
            // 3. Si está online, sirve desde el Cache y *luego* actualiza el cache en segundo plano.
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'supabase-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24, // 1 día
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
})