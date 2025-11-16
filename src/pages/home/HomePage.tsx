'use client'

import { useEffect, useState } from 'react'
import { Users, MapPin, TrendingUp, Calendar, RefreshCw } from 'lucide-react'
import { useOfflineSync } from '../../hooks/use-offline-sync';
import { DataCache } from '../../libs/index/data-cache'
import CandidateCard from '../../components/cards/candidate-card'
import { FEATURED_CANDIDATES } from '../../mockups/featured-candidates'
import FeaturedNewsCard from '../../components/news/featured-news-card'
import FloatingWhatsAppButton from '../../components/ui/floating-whatsapp-button'

interface HomePageProps {
  onNavigate?: (page: string) => void
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { isOnline, lastSync, isSyncing, syncNow } = useOfflineSync()
  const [dataInitialized, setDataInitialized] = useState(false)
  const [localSyncing, setLocalSyncing] = useState(false)

  useEffect(() => {
    DataCache.initializeCache()
    setDataInitialized(true)
  }, [])

  const formatLastSync = (date: Date | null) => {
    if (!date) return 'Nunca'
    const now = new Date()
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000)
    if (diffMinutes < 1) return 'Hace un momento'
    if (diffMinutes < 60) return `Hace ${diffMinutes} min`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `Hace ${diffHours}h`
    return date.toLocaleDateString('es-PE')
  }

  const handleSyncClick = async () => {
    setLocalSyncing(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    syncNow()
    setLocalSyncing(false)
  }

  return (
    <div className="min-h-full bg-white">
      {/* Hero Section */}
      <section className="text-white py-16 px-4" style={{ background: 'linear-gradient(135deg, #bf0909 0%, #d0d0d0 100%)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Explora información electoral clara y accesible
            </h1>
            <p className="text-lg md:text-xl opacity-95">
              Accede a perfiles de candidatos, programas electorales y detalles del proceso electoral en un solo lugar.
            </p>
          </div>
        </div>
      </section>

      {/* Status Bar - Offline Notice */}
      {!isOnline && (
        <div className="bg-orange-50 border-b-2 border-orange-200 px-4 py-3 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
              <p className="text-sm text-orange-700 font-medium">
                <strong>Modo offline:</strong> Consultando datos en caché. Actualización pendiente cuando recuperes conexión.
              </p>
            </div>
            <button
              onClick={handleSyncClick}
              disabled={isSyncing || localSyncing}
              className="text-xs bg-orange-200 hover:bg-orange-300 disabled:opacity-50 text-orange-900 px-4 py-2 rounded-lg font-bold transition-all hover:shadow-md active:shadow-none"
            >
              {isSyncing || localSyncing ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  Sincronizando...
                </span>
              ) : (
                'Sincronizar ahora'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Status Bar - Online with Last Sync */}
      {isOnline && lastSync && (
        <div className="bg-green-50 border-b-2 border-green-200 px-4 py-2 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-green-700">
            <span>
              Última actualización: <strong>{formatLastSync(lastSync)}</strong>
            </span>
            <button
              onClick={handleSyncClick}
              disabled={isSyncing || localSyncing}
              className="flex items-center gap-2 bg-green-200 hover:bg-green-300 disabled:opacity-50 px-4 py-1.5 rounded-lg font-bold transition-all hover:shadow-md active:shadow-none"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing || localSyncing ? 'animate-spin' : ''}`} />
              {isSyncing || localSyncing ? 'Sincronizando...' : 'Sincronizar'}
            </button>
          </div>
        </div>
      )}

      {/* Featured News Card - Minimalista después del Status Bar */}
      <FeaturedNewsCard 
        onReadMore={() => {
          // Navegar a noticias cuando se hace clic
          if (onNavigate) {
            onNavigate('news')
          }
        }}
      />

      {/* Stats Section */}
      <section className="py-12 px-4 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg neomorph-card p-6 border border-neutral-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-500 text-sm font-medium">Candidatos</p>
                <p className="text-3xl font-bold text-secondary mt-1">247</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg neomorph-card p-6 border border-neutral-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-500 text-sm font-medium">Regiones</p>
                <p className="text-3xl font-bold text-secondary mt-1">32</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg neomorph-card p-6 border border-neutral-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-500 text-sm font-medium">Partidos</p>
                <p className="text-3xl font-bold text-secondary mt-1">14</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg neomorph-card p-6 border border-neutral-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-500 text-sm font-medium">Próximas Votaciones</p>
                <p className="text-3xl font-bold text-secondary mt-1">3</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Candidates */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-secondary mb-2">Candidatos Destacados</h2>
            <p className="text-neutral-600">Conoce a los candidatos más buscados y sus perfiles</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_CANDIDATES.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-white py-16 px-4" style={{ background: 'linear-gradient(to right, #bf0909 0%, #d0d0d0 100%)' }}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Mantente informado</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Consulta información actualizada sobre el proceso electoral. La app se sincroniza automáticamente cuando vuelves a tener conexión.
          </p>
          <button className="px-8 py-3 bg-white text-secondary font-bold rounded-lg hover:shadow-lg transition-shadow neomorph-button">
            Explorar más
          </button>
        </div>
      </section>

      {/* Floating WhatsApp Button - Solo en Home */}
      <FloatingWhatsAppButton 
        phoneNumber="15556374232"
        message="Hola, tengo una pregunta sobre la plataforma electoral."
      />
    </div>
  )
}

