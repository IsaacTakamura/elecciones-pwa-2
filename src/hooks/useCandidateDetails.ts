'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { getCandidateById } from '../services/supabase/candidates.service'
import type { Candidate, NewsArticle } from '../mockups/electoral-data'

// Caché para detalles de candidatos
const detailsCache = new Map<string, { data: Candidate; timestamp: number }>()
const CACHE_DURATION = 10 * 60 * 1000 // 10 minutos

interface UseCandidateDetailsResult {
  candidate: Candidate | null
  candidateNews: NewsArticle[]
  isLoading: boolean
  error: Error | null
  loadDetails: (candidateId: string) => Promise<void>
  downloadForOffline: (candidateId: string) => Promise<void>
  isDownloaded: (candidateId: string) => boolean
}

export function useCandidateDetails(): UseCandidateDetailsResult {
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [candidateNews, setCandidateNews] = useState<NewsArticle[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const currentCandidateId = useRef<string | null>(null)

  const loadDetails = useCallback(async (candidateId: string) => {
    // Si ya está cargando el mismo candidato, no hacer nada
    if (currentCandidateId.current === candidateId && isLoading) {
      return
    }

    currentCandidateId.current = candidateId

    // Verificar caché en memoria
    const cached = detailsCache.get(candidateId)
    const now = Date.now()
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      setCandidate(cached.data)
      const extendedCandidate = cached.data as Candidate & { news?: NewsArticle[] }
      setCandidateNews(extendedCandidate.news || [])
      setIsLoading(false)
      return
    }

    // Verificar caché offline si no hay conexión
    if (!navigator.onLine) {
      try {
        const offlineKey = `candidate:${candidateId}:offline`
        const cachedStr = localStorage.getItem(offlineKey)
        if (cachedStr) {
          const offlineData = JSON.parse(cachedStr) as Candidate
          setCandidate(offlineData)
          const extendedCandidate = offlineData as Candidate & { news?: NewsArticle[] }
          setCandidateNews(extendedCandidate.news || [])
          setIsLoading(false)
          return
        }
      } catch (err) {
        console.warn('Error loading from offline cache:', err)
      }
    }

    try {
      setIsLoading(true)
      setError(null)
      const data = await getCandidateById(candidateId)
      
      if (data) {
        // Guardar en caché
        detailsCache.set(candidateId, { data, timestamp: now })
        
        setCandidate(data)
        const extendedCandidate = data as Candidate & { news?: NewsArticle[] }
        setCandidateNews(extendedCandidate.news || [])
      } else {
        setCandidate(null)
        setCandidateNews([])
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading candidate details')
      setError(error)
      console.error('Error loading candidate details:', error)
      
      // Intentar cargar desde caché offline en caso de error
      try {
        const offlineKey = `candidate:${candidateId}:offline`
        const cachedStr = localStorage.getItem(offlineKey)
        if (cachedStr) {
          const offlineData = JSON.parse(cachedStr) as Candidate
          setCandidate(offlineData)
          const extendedCandidate = offlineData as Candidate & { news?: NewsArticle[] }
          setCandidateNews(extendedCandidate.news || [])
        } else {
          setCandidate(null)
          setCandidateNews([])
        }
      } catch (cacheErr) {
        console.error('Error loading from cache:', cacheErr)
        setCandidate(null)
        setCandidateNews([])
      }
    } finally {
      setIsLoading(false)
    }
  }, [isLoading])

  // Limpiar caché si es muy grande (más de 50 entradas)
  useEffect(() => {
    if (detailsCache.size > 50) {
      const entries = Array.from(detailsCache.entries())
      // Eliminar las más antiguas
      entries
        .sort((a, b) => a[1].timestamp - b[1].timestamp)
        .slice(0, 25)
        .forEach(([id]) => detailsCache.delete(id))
    }
  }, [candidate])

  const downloadForOffline = useCallback(async (candidateId: string) => {
    try {
      const candidateData = await getCandidateById(candidateId)
      if (candidateData) {
        // Guardar detalles del candidato para offline usando localStorage directamente
        const offlineKey = `candidate:${candidateId}:offline`
        try {
          localStorage.setItem(offlineKey, JSON.stringify(candidateData))
        } catch (err) {
          console.error('Error saving candidate details to localStorage:', err)
        }
        
        // Actualizar la lista de candidatos descargados
        try {
          const cachedStr = localStorage.getItem('downloaded-candidates')
          let downloadedCandidates: string[] = []
          
          if (cachedStr) {
            try {
              const parsed = JSON.parse(cachedStr)
              downloadedCandidates = Array.isArray(parsed) ? parsed : []
            } catch (parseErr) {
              console.warn('Error parsing downloaded-candidates, resetting:', parseErr)
              downloadedCandidates = []
            }
          }
          
          if (!downloadedCandidates.includes(candidateId)) {
            downloadedCandidates.push(candidateId)
            localStorage.setItem('downloaded-candidates', JSON.stringify(downloadedCandidates))
          }
        } catch (storageErr) {
          console.error('Error updating downloaded-candidates list:', storageErr)
        }
      }
    } catch (err) {
      console.error('Error downloading candidate for offline:', err)
      throw err
    }
  }, [])

  const isDownloaded = useCallback((candidateId: string): boolean => {
    try {
      const cachedStr = localStorage.getItem('downloaded-candidates')
      if (!cachedStr) return false
      
      const parsed = JSON.parse(cachedStr)
      const downloadedCandidates = Array.isArray(parsed) ? parsed : []
      return downloadedCandidates.includes(candidateId)
    } catch (err) {
      console.error('Error checking if candidate is downloaded:', err)
      return false
    }
  }, [])

  return useMemo(
    () => ({
      candidate,
      candidateNews,
      isLoading,
      error,
      loadDetails,
      downloadForOffline,
      isDownloaded,
    }),
    [candidate, candidateNews, isLoading, error, loadDetails, downloadForOffline, isDownloaded]
  )
}


