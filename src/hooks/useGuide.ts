'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getGuideData, type GuideData } from '../services/supabase/guide.service'
import { offlineManager } from '../libs/index/offline-manager'

const CACHE_KEY = 'guide-data-cache'
const CACHE_DURATION = 10 * 60 * 1000 // 10 minutos

interface UseGuideResult {
  guideData: GuideData
  isLoading: boolean
  error: Error | null
  isOffline: boolean
  refresh: () => Promise<void>
  downloadForOffline: () => Promise<void>
  isDownloaded: boolean
}

export function useGuide(): UseGuideResult {
  const [guideData, setGuideData] = useState<GuideData>({
    instrucciones: [],
    mesasVotacion: [],
    planchasPresidenciales: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [isDownloaded, setIsDownloaded] = useState(false)

  // Verificar si hay datos descargados
  useEffect(() => {
    const checkDownloaded = () => {
      const downloaded = localStorage.getItem('guide-downloaded')
      setIsDownloaded(downloaded === 'true')
    }
    checkDownloaded()

    // Escuchar cambios de conexión
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const loadGuideData = useCallback(async () => {
    // Si está offline, intentar cargar desde caché
    if (isOffline) {
      const cached = offlineManager.getCachedData(CACHE_KEY) as GuideData | null
      if (cached) {
        setGuideData(cached)
        setIsLoading(false)
        return
      }
    }

    // Verificar caché en memoria
    const cached = localStorage.getItem(CACHE_KEY)
    if (cached) {
      try {
        const parsed = JSON.parse(cached)
        const timestamp = parsed.timestamp || 0
        const now = Date.now()

        if (now - timestamp < CACHE_DURATION) {
          setGuideData(parsed.data)
          setIsLoading(false)
          // Si hay conexión, actualizar en segundo plano
          if (!isOffline) {
            loadFromSupabase()
          }
          return
        }
      } catch (err) {
        console.error('Error parsing cached guide data:', err)
      }
    }

    // Cargar desde Supabase
    await loadFromSupabase()
  }, [isOffline])

  const loadFromSupabase = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await getGuideData()

      // Guardar en caché
      const cacheData = {
        data,
        timestamp: Date.now(),
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData))
      offlineManager.cacheData(CACHE_KEY, data)

      setGuideData(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading guide data')
      setError(error)
      console.error('Error loading guide:', error)

      // Intentar cargar desde caché si hay error
      const cached = offlineManager.getCachedData(CACHE_KEY) as GuideData | null
      if (cached) {
        setGuideData(cached)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGuideData()
  }, [loadGuideData])

  const refresh = useCallback(async () => {
    // Limpiar caché y recargar
    localStorage.removeItem(CACHE_KEY)
    await loadFromSupabase()
  }, [loadFromSupabase])

  const downloadForOffline = useCallback(async () => {
    try {
      setIsLoading(true)
      // Cargar datos frescos
      const data = await getGuideData()

      // Guardar en caché permanente para offline
      const cacheData = {
        data,
        timestamp: Date.now(),
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData))
      offlineManager.cacheData(CACHE_KEY, data)

      // Marcar como descargado
      localStorage.setItem('guide-downloaded', 'true')
      setIsDownloaded(true)
      setGuideData(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error downloading guide data')
      setError(error)
      console.error('Error downloading guide:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return useMemo(
    () => ({
      guideData,
      isLoading,
      error,
      isOffline,
      refresh,
      downloadForOffline,
      isDownloaded,
    }),
    [guideData, isLoading, error, isOffline, refresh, downloadForOffline, isDownloaded]
  )
}




