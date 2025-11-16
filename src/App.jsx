// src/App.jsx
import { useEffect } from 'react'
import { Router } from './app/router/router'
import { registerSW } from 'virtual:pwa-register'

function App() {
  useEffect(() => {
    // Registrar el service worker automáticamente
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        console.log('[PWA] Nueva versión disponible')
      },
      onOfflineReady() {
        console.log('[PWA] ✅ Service Worker registrado y listo para offline')
      },
      onRegistered(registration) {
        console.log('[PWA] ✅ Service Worker registrado:', registration)
      },
      onRegisterError(error) {
        console.error('[PWA] ❌ Error registrando Service Worker:', error)
      },
    })
  }, [])

  return <Router />
}

export default App
