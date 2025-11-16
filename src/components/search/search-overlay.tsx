'use client'

import { useState, useEffect } from 'react'
import { Search, X, Users, MapPin, Zap } from 'lucide-react'

interface SearchOverlayProps {
  isOpen: boolean
  onClose: () => void
}

const MOCK_CANDIDATES = [
  { id: 1, name: 'Ana María González', party: 'Partido Verde', position: 'Diputada Federal', region: 'Ciudad de México' },
  { id: 2, name: 'Carlos Rodríguez', party: 'Coalición Popular', position: 'Gobernador', region: 'Jalisco' },
  { id: 3, name: 'María López', party: 'Movimiento Progresista', position: 'Diputada Local', region: 'Monterrey' },
  { id: 4, name: 'Juan Pérez', party: 'Alianza Ciudadana', position: 'Presidente Municipal', region: 'Guadalajara' },
  { id: 5, name: 'Rosa Martinez', party: 'Partido Verde', position: 'Diputada Federal', region: 'Guadalajara' },
]

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(MOCK_CANDIDATES)
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine)
      const handleOnline = () => setIsOffline(false)
      const handleOffline = () => setIsOffline(true)
      
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)
      
      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
      }
    }
  }, [])

  const handleSearch = (value: string) => {
    setQuery(value)
    if (value.trim() === '') {
      setResults(MOCK_CANDIDATES)
    } else {
      const filtered = MOCK_CANDIDATES.filter(
        (candidate) =>
          candidate.name.toLowerCase().includes(value.toLowerCase()) ||
          candidate.party.toLowerCase().includes(value.toLowerCase()) ||
          candidate.position.toLowerCase().includes(value.toLowerCase()) ||
          candidate.region.toLowerCase().includes(value.toLowerCase())
      )
      setResults(filtered)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />

      {/* Search Overlay */}
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden opacity-100 translate-y-0 transition-all duration-200">
          {/* Search Input */}
          <div className="p-4 border-b border-neutral-200 bg-white">
            <div className="relative flex items-center gap-2">
              <Search className="w-5 h-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Busca candidatos, partidos, posiciones..."
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent outline-none text-lg placeholder:text-neutral-400"
              />
              <button onClick={onClose} className="p-1 hover:bg-neutral-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-neutral-400" />
              </button>
            </div>
            {isOffline && (
              <p className="text-xs text-orange-600 mt-2 flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Modo offline: mostrando datos en caché
              </p>
            )}
          </div>

          {/* Results */}
          <div className="max-h-96 overflow-y-auto">
            {results.length > 0 ? (
              <div className="divide-y divide-neutral-200">
                {results.map((candidate) => (
                  <button
                    key={candidate.id}
                    onClick={onClose}
                    className="w-full p-4 hover:bg-neutral-50 transition-colors text-left group"
                  >
                    <div className="flex items-start gap-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 group-hover:shadow-md transition-shadow"
                        style={{ background: 'linear-gradient(135deg, #bf0909 0%, #d0d0d0 100%)' }}
                      >
                        {candidate.name.split(' ')[0][0]}{candidate.name.split(' ')[1][0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{candidate.name}</h4>
                        <p className="text-sm text-neutral-600 truncate">{candidate.party}</p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-neutral-500">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {candidate.position}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {candidate.region}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Search className="w-12 h-12 text-neutral-200 mx-auto mb-2" />
                <p className="text-neutral-500 font-medium">No se encontraron resultados</p>
                <p className="text-sm text-neutral-400">Intenta con otro término de búsqueda</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}