'use client'

import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface UsePWAInstallResult {
  isInstallable: boolean
  isInstalled: boolean
  installPrompt: BeforeInstallPromptEvent | null
  install: () => Promise<boolean>
  isMobile: boolean
  isDesktop: boolean
}

export function usePWAInstall(): UsePWAInstallResult {
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    // Detectar si es móvil o escritorio
    const checkDevice = () => {
      const mobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      const desktop = !mobile && (window.innerWidth >= 1024 || !('ontouchstart' in window))
      setIsMobile(mobile)
      setIsDesktop(desktop)
    }
    checkDevice()
    window.addEventListener('resize', checkDevice)

    // Verificar si ya está instalada
    const checkInstalled = () => {
      // Para PWA instalada
      if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('[PWA] App ya está instalada (standalone)')
        setIsInstalled(true)
        return true
      }
      // Para iOS
      if ((window.navigator as any).standalone === true) {
        console.log('[PWA] App ya está instalada (iOS standalone)')
        setIsInstalled(true)
        return true
      }
      // Para Android
      if (window.matchMedia('(display-mode: fullscreen)').matches) {
        console.log('[PWA] App ya está instalada (fullscreen)')
        setIsInstalled(true)
        return true
      }
      return false
    }
    
    const alreadyInstalled = checkInstalled()
    if (alreadyInstalled) {
      return
    }

    // Verificar requisitos para instalación
    const checkInstallability = async () => {
      console.log('[PWA] Checking installability requirements...')
      
      // Verificar HTTPS o localhost
      const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      console.log('[PWA] Secure context:', isSecure, window.location.protocol)
      
      // Verificar Service Worker
      if ('serviceWorker' in navigator) {
        console.log('[PWA] Service Worker supported')
        try {
          const registration = await navigator.serviceWorker.getRegistration()
          console.log('[PWA] Service Worker registration:', registration ? 'Found' : 'Not found')
          if (registration) {
            console.log('[PWA] Service Worker state:', registration.active?.state)
          }
        } catch (error) {
          console.error('[PWA] Error checking service worker:', error)
        }
      } else {
        console.warn('[PWA] Service Worker NOT supported')
      }
      
      // Verificar manifest
      try {
        const manifestLink = document.querySelector('link[rel="manifest"]')
        console.log('[PWA] Manifest link:', manifestLink ? 'Found' : 'Not found')
        if (manifestLink) {
          const manifestUrl = (manifestLink as HTMLLinkElement).href
          console.log('[PWA] Manifest URL:', manifestUrl)
          try {
            const response = await fetch(manifestUrl)
            if (!response.ok) {
              console.error('[PWA] Manifest fetch failed:', response.status, response.statusText)
            } else {
              const manifest = await response.json()
              console.log('[PWA] ✅ Manifest loaded:', manifest)
              console.log('[PWA] Manifest name:', manifest.name)
              console.log('[PWA] Manifest icons:', manifest.icons?.length || 0)
              if (manifest.icons && manifest.icons.length > 0) {
                manifest.icons.forEach((icon: any, index: number) => {
                  console.log(`[PWA] Icon ${index + 1}:`, icon.src, icon.sizes)
                })
              }
            }
          } catch (error) {
            console.error('[PWA] ❌ Error loading manifest:', error)
          }
        } else {
          console.warn('[PWA] ⚠️ Manifest link not found in HTML. VitePWA should inject it automatically.')
          console.warn('[PWA] Make sure vite-plugin-pwa is properly configured and the app is built.')
        }
      } catch (error) {
        console.error('[PWA] Error checking manifest:', error)
      }
    }
    
    checkInstallability()

    // Escuchar el evento beforeinstallprompt (solo en navegadores compatibles)
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('[PWA] ✅ beforeinstallprompt event captured!')
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setInstallPrompt(promptEvent)
      setIsInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Escuchar cuando se instala
    const handleAppInstalled = () => {
      console.log('[PWA] ✅ App installed successfully')
      setIsInstalled(true)
      setIsInstallable(false)
      setInstallPrompt(null)
    }

    window.addEventListener('appinstalled', handleAppInstalled)

    // Log si el evento no se dispara después de un tiempo
    const timeout = setTimeout(() => {
      if (!isInstallable && !isInstalled) {
        console.warn('[PWA] ⚠️ beforeinstallprompt not fired after 3 seconds')
        console.warn('[PWA] Possible reasons:')
        console.warn('  - App already installed')
        console.warn('  - Not served over HTTPS (or localhost)')
        console.warn('  - Service Worker not registered')
        console.warn('  - Manifest not valid or missing icons')
        console.warn('  - Browser does not support PWA installation')
      }
    }, 3000)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      window.removeEventListener('resize', checkDevice)
      clearTimeout(timeout)
    }
  }, [])

  const install = async (): Promise<boolean> => {
    if (!installPrompt) {
      console.warn('[PWA] No install prompt available')
      return false
    }

    try {
      console.log('[PWA] Calling install prompt...')
      await installPrompt.prompt()
      const choiceResult = await installPrompt.userChoice
      
      console.log('[PWA] User choice:', choiceResult.outcome)
      
      if (choiceResult.outcome === 'accepted') {
        setIsInstalled(true)
        setIsInstallable(false)
        setInstallPrompt(null)
        return true
      }
      return false
    } catch (error) {
      console.error('[PWA] Error installing:', error)
      return false
    }
  }

  return {
    isInstallable,
    isInstalled,
    installPrompt,
    install,
    isMobile,
    isDesktop,
  }
}

