'use client'

import { useNews } from '../../hooks/useNews'
import { Newspaper, RefreshCw } from 'lucide-react'
import TikTokNewsFeed from '../../components/news/TikTokNewsFeed'
import { useOfflineSync } from '../../hooks/use-offline-sync'

export default function NewsPage() {
  const { news, isLoading, error, refresh } = useNews()
  const { isOnline } = useOfflineSync()

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500 mb-4">Error al cargar las noticias</p>
        <button
          onClick={refresh}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="p-3 rounded-xl neomorph-shadow"
              style={{ backgroundColor: '#f0f0f0' }}
            >
              <Newspaper className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#15376a' }} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: '#15376a' }}>
                Noticias Electorales
              </h1>
              <p className="text-sm sm:text-base text-neutral-600">Infórmate con las últimas noticias electorales</p>
            </div>
          </div>
          <button
            onClick={refresh}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors text-sm sm:text-base"
            title="Actualizar noticias"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="font-medium">Actualizar</span>
          </button>
        </div>
      </div>

      {/* TikTok News Feed */}
      <div 
        className="w-full"
        style={{ 
          minHeight: '500px',
          height: 'calc(100vh - 200px)',
          maxHeight: '900px'
        }}
      >
        <TikTokNewsFeed
          news={news}
          isLoading={isLoading}
          isOnline={isOnline}
        />
      </div>
    </div>
  )
}


