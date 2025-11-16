'use client'

import { memo } from 'react'
import { Clock, ChevronRight } from 'lucide-react'

interface FeaturedNews {
  id: string
  title: string
  excerpt: string
  category: string
  date: string
  image?: string
}

const FEATURED_NEWS: FeaturedNews[] = [
  {
    id: '1',
    title: 'Inicio de campañas electorales 2025',
    excerpt: 'Se da por iniciado el período oficial de campaña para las próximas elecciones.',
    category: 'Elecciones',
    date: '2025-11-15',
    image: 'linear-gradient(135deg, #bf0909 0%, #d0d0d0 100%)',
  },
  {
    id: '2',
    title: 'Debates presidenciales programados',
    excerpt: 'Se confirman tres debates presidenciales en diferentes ciudades del país.',
    category: 'Debates',
    date: '2025-11-14',
    image: 'linear-gradient(135deg, #15376a 0%, #2d5a8c 100%)',
  },
  {
    id: '3',
    title: 'Registro de candidatos finalizado',
    excerpt: 'Cierre del período de inscripción con participación de 14 agrupaciones políticas.',
    category: 'Registro',
    date: '2025-11-13',
    image: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
  },
]

interface FeaturedNewsProps {
  onNewsClick?: (id: string) => void
}

const FeaturedNewsSection = memo(function FeaturedNewsSection({ onNewsClick }: FeaturedNewsProps) {
  return (
    <section className="py-8 px-4 bg-gradient-to-b from-neutral-50 to-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-secondary mb-1">Noticias Destacadas</h2>
            <p className="text-sm text-neutral-500">Lo más importante de las elecciones</p>
          </div>
          <button 
            onClick={() => onNewsClick?.('all')}
            className="hidden sm:flex items-center gap-1 px-4 py-2 text-primary font-medium hover:bg-neutral-100 rounded-lg transition-colors"
          >
            Ver todas
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURED_NEWS.map((news) => (
            <article 
              key={news.id}
              onClick={() => onNewsClick?.(news.id)}
              className="group bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer"
            >
              {/* Image/Gradient */}
              <div 
                className="h-32 bg-gradient-to-br flex items-center justify-center relative overflow-hidden"
                style={{ background: news.image }}
              >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {/* Category Badge */}
                <div className="flex items-center gap-2">
                  <span 
                    className="inline-block px-2.5 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: '#bf0909' }}
                  >
                    {news.category}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-sm text-secondary leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {news.title}
                </h3>

                {/* Excerpt */}
                <p className="text-xs text-neutral-600 line-clamp-2">
                  {news.excerpt}
                </p>

                {/* Date */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-neutral-100">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <time className="text-xs text-neutral-500">
                    {new Date(news.date).toLocaleDateString('es-PE', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </time>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile View All Button */}
        <button 
          onClick={() => onNewsClick?.('all')}
          className="sm:hidden w-full mt-4 py-2.5 px-4 text-primary font-medium border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors"
        >
          Ver todas las noticias
        </button>
      </div>
    </section>
  )
})

export default FeaturedNewsSection
