'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Newspaper, ExternalLink, ChevronUp, ChevronDown, User } from 'lucide-react'
import { Badge } from '../ui/badge'
import type { NewsArticle } from '../../mockups/electoral-data'

interface TikTokNewsFeedProps {
  news: (NewsArticle & { candidateName?: string })[]
  isLoading?: boolean
  isOnline?: boolean
  onNewsClick?: (news: NewsArticle & { candidateName?: string }) => void
}

export default function TikTokNewsFeed({ 
  news, 
  isLoading = false, 
  isOnline = true,
  onNewsClick 
}: TikTokNewsFeedProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartY = useRef<number>(0)
  const touchEndY = useRef<number>(0)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Función para cambiar a la siguiente noticia
  const goToNext = useCallback(() => {
    if (currentIndex < news.length - 1 && !isScrolling) {
      setIsScrolling(true)
      setCurrentIndex(prev => prev + 1)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 500)
    }
  }, [currentIndex, news.length, isScrolling])

  // Función para cambiar a la noticia anterior
  const goToPrevious = useCallback(() => {
    if (currentIndex > 0 && !isScrolling) {
      setIsScrolling(true)
      setCurrentIndex(prev => prev - 1)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 500)
    }
  }, [currentIndex, isScrolling])

  // Manejar scroll con rueda del mouse
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    if (isScrolling) return

    if (e.deltaY > 0) {
      goToNext()
    } else {
      goToPrevious()
    }
  }, [isScrolling, goToNext, goToPrevious])

  // Manejar touch events para móvil
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
  }, [])

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    touchEndY.current = e.changedTouches[0].clientY
    const diff = touchStartY.current - touchEndY.current

    if (Math.abs(diff) > 50 && !isScrolling) {
      if (diff > 0) {
        goToNext()
      } else {
        goToPrevious()
      }
    }
  }, [isScrolling, goToNext, goToPrevious])

  // Manejar teclas de flecha
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isScrolling) return
      
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        goToNext()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        goToPrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isScrolling, goToNext, goToPrevious])

  // Agregar event listener para scroll con rueda
  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => container.removeEventListener('wheel', handleWheel)
    }
  }, [handleWheel])

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  // Resetear índice cuando cambian las noticias
  useEffect(() => {
    setCurrentIndex(0)
  }, [news.length])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-primary"></div>
      </div>
    )
  }

  if (news.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center p-6">
        <Newspaper className="w-16 h-16 text-neutral-300 mb-4" />
        <p className="text-neutral-500 text-lg">No hay noticias disponibles</p>
      </div>
    )
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full overflow-hidden"
      style={{ 
        height: 'calc(100vh - 250px)',
        minHeight: '400px',
        maxHeight: '900px'
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Contenedor principal con scroll suave */}
      <div 
        className="h-full transition-transform duration-500 ease-out"
        style={{
          transform: `translateY(-${currentIndex * 100}%)`,
        }}
      >
        {news.map((article, index) => (
          <div
            key={article.id}
            className="h-full w-full flex items-center justify-center p-3 sm:p-4 md:p-6 lg:p-8"
            style={{ minHeight: '100%' }}
          >
            <div className="w-full max-w-2xl mx-auto h-full flex flex-col">
              {/* Tarjeta de noticia */}
              <a
                href={article.link && isOnline ? article.link : '#'}
                target={isOnline ? "_blank" : undefined}
                rel={isOnline ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!isOnline) {
                    e.preventDefault()
                  }
                  onNewsClick?.(article)
                }}
                className={`flex-1 bg-white rounded-xl sm:rounded-2xl neomorph-shadow p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col transition-all duration-300 ${
                  isOnline 
                    ? 'hover:shadow-xl cursor-pointer group' 
                    : 'opacity-75 cursor-not-allowed'
                } ${
                  index === currentIndex ? 'scale-100' : 'scale-95 opacity-50'
                }`}
              >
                {/* Header de la noticia */}
                <div className="flex items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
                      <Newspaper className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    </div>
                    <Badge 
                      style={{ backgroundColor: '#bf0909', color: 'white' }}
                      className="text-xs sm:text-sm"
                    >
                      {article.category}
                    </Badge>
                  </div>
                  {isOnline && (
                    <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 group-hover:text-primary transition-colors flex-shrink-0" />
                  )}
                </div>

                {/* Título */}
                <h3 
                  className={`text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-3 sm:mb-4 leading-tight ${
                    isOnline ? 'group-hover:text-primary transition-colors' : ''
                  }`}
                  style={{ color: '#15376a' }}
                >
                  {article.title}
                </h3>

                {/* Contenido */}
                <div className="flex-1 overflow-y-auto pr-1">
                  <p className="text-sm sm:text-base md:text-lg text-neutral-700 leading-relaxed mb-4 sm:mb-6">
                    {article.excerpt}
                  </p>
                </div>

                {/* Información del candidato si está disponible */}
                {article.candidateName && (
                  <div className="flex items-center gap-2 pt-2 sm:pt-3 border-t border-neutral-100 mb-3 sm:mb-4">
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-400 flex-shrink-0" />
                    <span className="text-xs sm:text-sm text-neutral-500 font-medium">
                      {article.candidateName}
                    </span>
                  </div>
                )}

                {/* Footer */}
                <div className="pt-3 sm:pt-4 border-t border-neutral-200 mt-auto">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm text-neutral-500 font-medium truncate max-w-[60%] sm:max-w-none">
                        {article.source}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm text-neutral-500 flex-shrink-0">
                      {article.date ? new Date(article.date).toLocaleDateString('es-PE', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }) : ''}
                    </span>
                  </div>
                </div>
              </a>

              {/* Indicador de posición */}
              <div className="mt-3 sm:mt-4 flex justify-center gap-1">
                {news.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 sm:h-1.5 rounded-full transition-all duration-300 ${
                      i === currentIndex 
                        ? 'w-6 sm:w-8 bg-primary' 
                        : 'w-1 sm:w-1.5 bg-neutral-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Botones de navegación (solo en desktop/tablet) */}
      {news.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0 || isScrolling}
            className="hidden md:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-white/90 backdrop-blur-sm neomorph-shadow hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Noticia anterior"
          >
            <ChevronUp className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </button>
          <button
            onClick={goToNext}
            disabled={currentIndex === news.length - 1 || isScrolling}
            className="hidden md:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 p-2 sm:p-3 rounded-full bg-white/90 backdrop-blur-sm neomorph-shadow hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Siguiente noticia"
          >
            <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </button>
        </>
      )}

      {/* Indicador de scroll (solo en móvil) */}
      {news.length > 1 && currentIndex < news.length - 1 && (
        <div className="md:hidden absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex flex-col items-center gap-1 text-neutral-400">
            <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 animate-bounce" />
            <span className="text-xs">Desliza para ver más</span>
          </div>
        </div>
      )}
    </div>
  )
}

