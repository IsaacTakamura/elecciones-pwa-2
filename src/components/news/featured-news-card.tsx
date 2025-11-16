'use client'

import { memo, useEffect, useState } from 'react'
import { Clock, ChevronRight, Newspaper } from 'lucide-react'
import { getNewsArticlesData } from '../../libs/index/electoral-data'
import type { NewsArticle } from '../../mockups/electoral-data'

interface FeaturedNewsCardProps {
  onReadMore?: () => void
}

const FeaturedNewsCard = memo(function FeaturedNewsCard({ onReadMore }: FeaturedNewsCardProps) {
  const [featuredNews, setFeaturedNews] = useState<NewsArticle | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadFeaturedNews = async () => {
      try {
        const news = await getNewsArticlesData()
        // Obtener la noticia más reciente
        if (news && news.length > 0) {
          setFeaturedNews(news[0])
        }
      } catch (error) {
        console.error('Error loading featured news:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadFeaturedNews()
  }, [])

  if (isLoading) {
    return (
      <section className="px-4 py-6 bg-white border-b border-neutral-100">
        <div className="max-w-6xl mx-auto">
          <div className="bg-neutral-50 rounded-xl p-6 animate-pulse">
            <div className="h-4 bg-neutral-200 rounded w-24 mb-3"></div>
            <div className="h-6 bg-neutral-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-neutral-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-neutral-200 rounded w-2/3"></div>
          </div>
        </div>
      </section>
    )
  }

  if (!featuredNews) {
    return null
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Hoy'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ayer'
    } else {
      return date.toLocaleDateString('es-PE', {
        month: 'long',
        day: 'numeric',
      })
    }
  }

  return (
    <section className="px-4 py-6 bg-gradient-to-b from-neutral-50 to-white border-b border-neutral-100">
      <div className="max-w-6xl mx-auto">
        <article
          onClick={onReadMore}
          className="group bg-white rounded-xl border border-neutral-200 hover:border-primary/30 hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden"
        >
          <div className="p-6 md:p-8">
            {/* Header con ícono y etiqueta */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Newspaper className="w-4 h-4 text-primary" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-primary uppercase tracking-wide">
                  Noticia Destacada
                </span>
                {featuredNews.category && (
                  <>
                    <span className="text-neutral-300">•</span>
                    <span className="text-xs text-neutral-500">{featuredNews.category}</span>
                  </>
                )}
              </div>
            </div>

            {/* Título */}
            <h2 className="text-xl md:text-2xl font-bold text-secondary mb-3 leading-tight group-hover:text-primary transition-colors line-clamp-2">
              {featuredNews.title}
            </h2>

            {/* Extracto */}
            <p className="text-sm md:text-base text-neutral-600 leading-relaxed mb-4 line-clamp-2">
              {featuredNews.excerpt}
            </p>

            {/* Footer con fecha y leer más */}
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <Clock className="w-3.5 h-3.5" />
                <time>{formatDate(featuredNews.date)}</time>
              </div>
              <button className="flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2 transition-all group-hover:underline">
                Leer más
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
})

export default FeaturedNewsCard

