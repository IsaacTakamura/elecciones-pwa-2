'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getCandidatesData } from '../libs/index/electoral-data'
import type { Candidate } from '../mockups/electoral-data'

// Caché simple en memoria para evitar múltiples llamadas
let candidatesCache: Candidate[] | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutos

interface UseCandidatesResult {
  candidates: Candidate[]
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
}

export function useCandidates(): UseCandidatesResult {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadCandidates = useCallback(async () => {
    // Verificar caché en memoria
    const now = Date.now()
    if (candidatesCache && (now - cacheTimestamp) < CACHE_DURATION) {
      setCandidates(candidatesCache)
      setIsLoading(false)
      return
    }

    // Verificar caché offline si no hay conexión
    if (!navigator.onLine) {
      try {
        const cachedStr = localStorage.getItem('candidates:offline')
        if (cachedStr) {
          const cached = JSON.parse(cachedStr) as Candidate[]
          if (cached && cached.length > 0) {
            setCandidates(cached)
            candidatesCache = cached
            cacheTimestamp = now
            setIsLoading(false)
            return
          }
        }
      } catch (err) {
        console.warn('Error loading candidates from offline cache:', err)
      }
    }

    try {
      setIsLoading(true)
      setError(null)
      const data = await getCandidatesData()
      candidatesCache = data
      cacheTimestamp = now
      
      // Guardar en caché offline
      try {
        localStorage.setItem('candidates:offline', JSON.stringify(data))
      } catch (storageErr) {
        console.warn('Error saving candidates to offline cache:', storageErr)
      }
      
      setCandidates(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading candidates')
      setError(error)
      console.error('Error loading candidates:', error)
      
      // Intentar cargar desde caché offline en caso de error
      try {
        const cachedStr = localStorage.getItem('candidates:offline')
        if (cachedStr) {
          const cached = JSON.parse(cachedStr) as Candidate[]
          if (cached && cached.length > 0) {
            setCandidates(cached)
            candidatesCache = cached
            cacheTimestamp = now
          }
        }
      } catch (cacheErr) {
        console.error('Error loading from cache:', cacheErr)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCandidates()
  }, [loadCandidates])

  const refresh = useCallback(async () => {
    candidatesCache = null
    cacheTimestamp = 0
    await loadCandidates()
  }, [loadCandidates])

  return useMemo(
    () => ({
      candidates,
      isLoading,
      error,
      refresh,
    }),
    [candidates, isLoading, error, refresh]
  )
}


