'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getPoliticalParties, getPartyWithDetails, type PartyWithDetails } from '../services/supabase/parties.service'
import { offlineManager } from '../libs/index/offline-manager'

const CACHE_KEY = 'political-parties-cache'
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutos

interface UsePoliticalPartiesResult {
  parties: PartyWithDetails[]
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
  downloadForOffline: (partyId: string) => Promise<void>
  isDownloaded: (partyId: string) => boolean
}

let partiesCache: PartyWithDetails[] | null = null
let cacheTimestamp: number = 0

export function usePoliticalParties(): UsePoliticalPartiesResult {
  const [parties, setParties] = useState<PartyWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadParties = useCallback(async () => {
    // Verificar caché en memoria
    const now = Date.now()
    if (partiesCache && (now - cacheTimestamp) < CACHE_DURATION) {
      setParties(partiesCache)
      setIsLoading(false)
      return
    }

    // Verificar caché offline
    try {
      const cached = offlineManager.getCachedData(CACHE_KEY) as PartyWithDetails[] | null
      if (cached && cached.length > 0) {
        setParties(cached)
        partiesCache = cached
        cacheTimestamp = now
        setIsLoading(false)
        
        // Si está online, actualizar en segundo plano
        if (navigator.onLine) {
          loadPartiesFromAPI()
        }
        return
      }
    } catch (err) {
      console.warn('Error loading cached parties:', err)
    }

    // Cargar desde API
    await loadPartiesFromAPI()
  }, [])

  const loadPartiesFromAPI = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await getPoliticalParties()
      
      // Guardar en caché
      partiesCache = data
      cacheTimestamp = Date.now()
      offlineManager.cacheData(CACHE_KEY, data)
      
      setParties(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading parties')
      setError(error)
      console.error('Error loading parties:', error)
      
      // Intentar cargar desde caché offline en caso de error
      try {
        const cached = offlineManager.getCachedData(CACHE_KEY) as PartyWithDetails[] | null
        if (cached && cached.length > 0) {
          setParties(cached)
        }
      } catch (cacheErr) {
        console.error('Error loading from cache:', cacheErr)
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadParties()
  }, [loadParties])

  const refresh = useCallback(async () => {
    partiesCache = null
    cacheTimestamp = 0
    await loadPartiesFromAPI()
  }, [loadPartiesFromAPI])

  const downloadForOffline = useCallback(async (partyId: string) => {
    try {
      const partyDetails = await getPartyWithDetails(partyId)
      if (partyDetails) {
        // Guardar detalles del partido para offline usando localStorage directamente
        const offlineKey = `party:${partyId}:offline`
        try {
          localStorage.setItem(offlineKey, JSON.stringify(partyDetails))
        } catch (err) {
          console.error('Error saving party details to localStorage:', err)
        }
        
        // Actualizar la lista de partidos descargados
        try {
          const cachedStr = localStorage.getItem('downloaded-parties')
          let downloadedParties: string[] = []
          
          if (cachedStr) {
            try {
              const parsed = JSON.parse(cachedStr)
              downloadedParties = Array.isArray(parsed) ? parsed : []
            } catch (parseErr) {
              console.warn('Error parsing downloaded-parties, resetting:', parseErr)
              downloadedParties = []
            }
          }
          
          if (!downloadedParties.includes(partyId)) {
            downloadedParties.push(partyId)
            localStorage.setItem('downloaded-parties', JSON.stringify(downloadedParties))
          }
        } catch (storageErr) {
          console.error('Error updating downloaded-parties list:', storageErr)
        }
      }
    } catch (err) {
      console.error('Error downloading party for offline:', err)
      throw err
    }
  }, [])

  const isDownloaded = useCallback((partyId: string): boolean => {
    try {
      const cachedStr = localStorage.getItem('downloaded-parties')
      if (!cachedStr) return false
      
      const parsed = JSON.parse(cachedStr)
      const downloadedParties = Array.isArray(parsed) ? parsed : []
      return downloadedParties.includes(partyId)
    } catch (err) {
      console.error('Error checking if party is downloaded:', err)
      return false
    }
  }, [])

  return useMemo(
    () => ({
      parties,
      isLoading,
      error,
      refresh,
      downloadForOffline,
      isDownloaded,
    }),
    [parties, isLoading, error, refresh, downloadForOffline, isDownloaded]
  )
}

