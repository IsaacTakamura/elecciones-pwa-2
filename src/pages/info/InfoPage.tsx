'use client'

import { useState, useMemo } from 'react'
import { useGuide } from '../../hooks/useGuide'
import { BookOpen, Download, RefreshCw, MapPin, Users, FileText, CheckCircle, AlertCircle, Wifi, WifiOff } from 'lucide-react'
import { Badge } from '../../components/ui/badge'

export default function InfoPage() {
  const { guideData, isLoading, error, isOffline, refresh, downloadForOffline, isDownloaded } = useGuide()
  const [activeSection, setActiveSection] = useState<'instrucciones' | 'mesas' | 'planchas'>('instrucciones')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Obtener categorías únicas
  const categories = useMemo(() => {
    const cats = new Set<string>()
    guideData.instrucciones.forEach(inst => {
      if (inst.categoria) cats.add(inst.categoria)
    })
    return Array.from(cats).sort()
  }, [guideData.instrucciones])

  // Filtrar instrucciones por categoría
  const filteredInstrucciones = useMemo(() => {
    if (!selectedCategory) return guideData.instrucciones
    return guideData.instrucciones.filter(inst => inst.categoria === selectedCategory)
  }, [guideData.instrucciones, selectedCategory])

  if (isLoading && guideData.instrucciones.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="p-3 rounded-xl neomorph-shadow"
              style={{ backgroundColor: '#f0f0f0' }}
            >
              <BookOpen className="w-6 h-6" style={{ color: '#15376a' }} />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
                Guía para Mesa de Partes
              </h1>
              <p className="text-neutral-600">Información y procedimientos electorales</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOffline ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-orange-50 rounded-lg border border-orange-200">
                <WifiOff className="w-4 h-4 text-orange-600" />
                <span className="text-xs text-orange-700 font-medium">Modo Offline</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg border border-green-200">
                <Wifi className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 font-medium">En línea</span>
              </div>
            )}
            <button
              onClick={refresh}
              disabled={isLoading || isOffline}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              title="Actualizar información"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="text-sm font-medium">Actualizar</span>
            </button>
            <button
              onClick={downloadForOffline}
              disabled={isLoading || isOffline}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              title="Descargar para uso offline"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isDownloaded ? 'Actualizado' : 'Descargar'}
              </span>
            </button>
          </div>
        </div>

        {isDownloaded && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-700">
              Contenido descargado. Disponible sin conexión.
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm text-red-700">
              {error.message}. {isOffline ? 'Usando datos en caché.' : 'Intenta actualizar.'}
            </span>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl neomorph-shadow p-1">
        <div className="grid grid-cols-3 gap-1">
          <button
            onClick={() => {
              setActiveSection('instrucciones')
              setSelectedCategory(null)
            }}
            className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeSection === 'instrucciones'
                ? 'bg-primary text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Instrucciones</span>
            </div>
          </button>
          <button
            onClick={() => setActiveSection('mesas')}
            className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeSection === 'mesas'
                ? 'bg-primary text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>Mesas de Votación</span>
            </div>
          </button>
          <button
            onClick={() => setActiveSection('planchas')}
            className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              activeSection === 'planchas'
                ? 'bg-primary text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Users className="w-4 h-4" />
              <span>Planchas Presidenciales</span>
            </div>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Instrucciones Section */}
        {activeSection === 'instrucciones' && (
          <div className="space-y-4">
            {/* Category Filter */}
            {categories.length > 0 && (
              <div className="bg-white rounded-xl neomorph-shadow p-4">
                <h3 className="text-sm font-semibold mb-3" style={{ color: '#15376a' }}>
                  Filtrar por categoría
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      selectedCategory === null
                        ? 'bg-primary text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    Todas
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        selectedCategory === cat
                          ? 'bg-primary text-white'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Instructions List */}
            {filteredInstrucciones.length > 0 ? (
              <div className="space-y-4">
                {filteredInstrucciones.map((instruccion) => (
                  <div
                    key={instruccion.id}
                    className="bg-white rounded-xl neomorph-shadow p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold" style={{ color: '#15376a' }}>
                            {instruccion.titulo}
                          </h3>
                          {instruccion.categoria && (
                            <Badge>{instruccion.categoria}</Badge>
                          )}
                        </div>
                        {instruccion.descripcion && (
                          <p className="text-sm text-neutral-600 mb-3">{instruccion.descripcion}</p>
                        )}
                        {instruccion.contenido && (
                          <div className="prose prose-sm max-w-none">
                            <div className="text-sm text-neutral-700 whitespace-pre-wrap">
                              {instruccion.contenido}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {instruccion.mediaUrl && (
                      <div className="pt-4 border-t border-neutral-200">
                        <a
                          href={instruccion.mediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline text-sm flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          Ver recurso multimedia
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl neomorph-shadow p-12 text-center">
                <FileText className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                <p className="text-neutral-500">No hay instrucciones disponibles</p>
              </div>
            )}
          </div>
        )}

        {/* Mesas de Votación Section */}
        {activeSection === 'mesas' && (
          <div className="space-y-4">
            {guideData.mesasVotacion.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {guideData.mesasVotacion.map((mesa) => (
                  <div
                    key={mesa.id}
                    className="bg-white rounded-xl neomorph-shadow p-6 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        <h3 className="font-bold text-lg" style={{ color: '#15376a' }}>
                          Mesa {mesa.numeroMesa}
                        </h3>
                      </div>
                    </div>

                    {mesa.localVotacion && (
                      <div className="space-y-2 text-sm">
                        {mesa.localVotacion.nombre && (
                          <p className="font-semibold text-neutral-900">
                            {mesa.localVotacion.nombre}
                          </p>
                        )}
                        {mesa.localVotacion.direccion && (
                          <p className="text-neutral-600">
                            📍 {mesa.localVotacion.direccion}
                          </p>
                        )}
                        {(mesa.localVotacion.region || mesa.localVotacion.provincia || mesa.localVotacion.distrito) && (
                          <p className="text-neutral-500 text-xs">
                            {[
                              mesa.localVotacion.distrito,
                              mesa.localVotacion.provincia,
                              mesa.localVotacion.region,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-neutral-200 space-y-1 text-xs text-neutral-600">
                      {mesa.pabellon && <p>🏛️ Pabellón: {mesa.pabellon}</p>}
                      {mesa.aula && <p>🚪 Aula: {mesa.aula}</p>}
                      {mesa.piso && <p>📊 Piso: {mesa.piso}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl neomorph-shadow p-12 text-center">
                <MapPin className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                <p className="text-neutral-500">No hay mesas de votación disponibles</p>
              </div>
            )}
          </div>
        )}

        {/* Planchas Presidenciales Section */}
        {activeSection === 'planchas' && (
          <div className="space-y-4">
            {guideData.planchasPresidenciales.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {guideData.planchasPresidenciales.map((plancha) => (
                  <div
                    key={plancha.id}
                    className="bg-white rounded-xl neomorph-shadow p-6 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      {plancha.partidoPolitico?.logoUrl && (
                        <img
                          src={plancha.partidoPolitico.logoUrl}
                          alt={plancha.partidoPolitico.nombre}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-bold" style={{ color: '#15376a' }}>
                          {plancha.partidoPolitico?.nombre || 'Plancha Presidencial'}
                        </h3>
                        {plancha.partidoPolitico?.resumen && (
                          <p className="text-xs text-neutral-600 mt-1 line-clamp-2">
                            {plancha.partidoPolitico.resumen}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl neomorph-shadow p-12 text-center">
                <Users className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                <p className="text-neutral-500">No hay planchas presidenciales disponibles</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

