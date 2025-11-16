'use client'

import { newsArticles } from '../../libs/index/electoral-data'
import { Newspaper, ExternalLink } from 'lucide-react'
import { Badge } from '../../components/ui/badge'

export default function NewsPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-xl neomorph-shadow"
            style={{ backgroundColor: '#f0f0f0' }}
          >
            <Newspaper className="w-6 h-6" style={{ color: '#15376a' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Noticias Electorales
            </h1>
            <p className="text-neutral-600">Informate con las últimas noticias de El Comercio</p>
          </div>
        </div>
      </div>

      {/* News Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {newsArticles.map((article) => (
          <a
            key={article.id}
            href={article.link}
            className="bg-white rounded-xl neomorph-shadow p-6 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <Badge style={{ backgroundColor: '#bf0909', color: 'white' }}>
                  {article.category}
                </Badge>
                <ExternalLink className="w-4 h-4 text-neutral-400 group-hover:text-primary" />
              </div>
              <h3 className="font-bold text-lg" style={{ color: '#15376a' }}>
                {article.title}
              </h3>
              <p className="text-sm text-neutral-600">{article.excerpt}</p>
              <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
                <span className="text-xs text-neutral-500 font-medium">{article.source}</span>
                <span className="text-xs text-neutral-500">
                  {new Date(article.date).toLocaleDateString('es-PE')}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
