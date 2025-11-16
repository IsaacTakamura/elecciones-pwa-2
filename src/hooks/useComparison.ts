'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getComparisonData, type ComparisonCandidate } from '../services/supabase/comparison.service'

// Caché para datos de comparación
const comparisonCache = new Map<string, { data: ComparisonCandidate[]; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutos

interface UseComparisonResult {
  comparisonData: ComparisonCandidate[]
  isLoading: boolean
  error: Error | null
  loadComparison: (candidateIds: string[]) => Promise<void>
}

export function useComparison(): UseComparisonResult {
  const [comparisonData, setComparisonData] = useState<ComparisonCandidate[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadComparison = useCallback(async (candidateIds: string[]) => {
    if (candidateIds.length === 0) {
      setComparisonData([])
      return
    }

    // Crear clave de caché basada en IDs ordenados
    const cacheKey = candidateIds.sort().join(',')

    // Verificar caché
    const cached = comparisonCache.get(cacheKey)
    const now = Date.now()
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      setComparisonData(cached.data)
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const data = await getComparisonData(candidateIds)
      
      // Guardar en caché
      comparisonCache.set(cacheKey, { data, timestamp: now })
      
      setComparisonData(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading comparison data')
      setError(error)
      console.error('Error loading comparison:', error)
      setComparisonData([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Limpiar caché si es muy grande (más de 20 entradas)
  useEffect(() => {
    if (comparisonCache.size > 20) {
      const entries = Array.from(comparisonCache.entries())
      // Eliminar las más antiguas
      entries
        .sort((a, b) => a[1].timestamp - b[1].timestamp)
        .slice(0, 10)
        .forEach(([key]) => comparisonCache.delete(key))
    }
  }, [comparisonData])

  return useMemo(
    () => ({
      comparisonData,
      isLoading,
      error,
      loadComparison,
    }),
    [comparisonData, isLoading, error, loadComparison]
  )
}




