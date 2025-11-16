'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { getNewsArticles } from '../services/supabase/news.service'
import type { NewsArticle } from '../mockups/electoral-data'

// Caché para noticias
let newsCache: (NewsArticle & { candidateName?: string })[] | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 3 * 60 * 1000 // 3 minutos (las noticias cambian más frecuentemente)

interface UseNewsResult {
  news: (NewsArticle & { candidateName?: string })[]
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
}

export function useNews(): UseNewsResult {
  const [news, setNews] = useState<(NewsArticle & { candidateName?: string })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadNews = useCallback(async () => {
    // Verificar caché
    const now = Date.now()
    if (newsCache && (now - cacheTimestamp) < CACHE_DURATION) {
      setNews(newsCache)
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const data = await getNewsArticles()
      newsCache = data
      cacheTimestamp = now
      setNews(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error loading news')
      setError(error)
      console.error('Error loading news:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNews()
  }, [loadNews])

  const refresh = useCallback(async () => {
    newsCache = null
    cacheTimestamp = 0
    await loadNews()
  }, [loadNews])

  return useMemo(
    () => ({
      news,
      isLoading,
      error,
      refresh,
    }),
    [news, isLoading, error, refresh]
  )
}




