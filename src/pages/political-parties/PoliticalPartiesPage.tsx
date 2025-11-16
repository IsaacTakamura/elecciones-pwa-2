'use client'

import { useState, useMemo } from 'react'
import { usePoliticalParties } from '../../hooks/usePoliticalParties'
import { getPresidentialCandidates, getPresidentialProposals, type PresidentialCandidate, type CandidateProposal } from '../../services/supabase/parties.service'
import { Building2, Users, FileText, Download, CheckCircle, WifiOff } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { PartyCardSkeleton, PresidentialCandidateSkeleton, GovernmentPlanSkeleton } from '../../components/ui/skeleton'
import { useOfflineSync } from '../../hooks/use-offline-sync'

export default function PoliticalPartiesPage() {
  const { parties, isLoading, error, downloadForOffline, isDownloaded } = usePoliticalParties()
  const { isOnline } = useOfflineSync()
  const [selectedParty, setSelectedParty] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'partidos' | 'presidenciales' | 'propuestas'>('partidos')
  const [presidentialCandidates, setPresidentialCandidates] = useState<PresidentialCandidate[]>([])
  const [presidentialProposals, setPresidentialProposals] = useState<CandidateProposal[]>([])
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [downloadingParty, setDownloadingParty] = useState<string | null>(null)

  // Cargar detalles cuando se selecciona un partido
  useMemo(() => {
    if (selectedParty) {
      setLoadingDetails(true)
      Promise.all([
        getPresidentialCandidates(selectedParty),
        getPresidentialProposals(selectedParty),
      ]).then(([planchas, propuestas]) => {
        setPresidentialCandidates(planchas)
        setPresidentialProposals(propuestas)
        setLoadingDetails(false)
      }).catch((err) => {
        console.error('Error loading party details:', err)
        setLoadingDetails(false)
      })
    }
  }, [selectedParty])

  const handlePartyClick = (partyId: string) => {
    setSelectedParty(partyId)
    setActiveTab('presidenciales')
  }

  const handleDownloadParty = async (partyId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDownloadingParty(partyId)
    try {
      await downloadForOffline(partyId)
      // Recargar detalles después de descargar
      const [planchas, propuestas] = await Promise.all([
        getPresidentialCandidates(partyId),
        getPresidentialProposals(partyId),
      ])
      setPresidentialCandidates(planchas)
      setPresidentialProposals(propuestas)
    } catch (err) {
      console.error('Error downloading party:', err)
    } finally {
      setDownloadingParty(null)
    }
  }

  if (error && parties.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500 mb-4">Error al cargar los partidos políticos</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-xl neomorph-shadow"
            style={{ backgroundColor: '#f0f0f0' }}
          >
            <Building2 className="w-6 h-6" style={{ color: '#15376a' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Agrupaciones Políticas
            </h1>
            <p className="text-neutral-600">Conoce los partidos participantes en las elecciones 2025</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="w-full border-b-2 border-neutral-200">
        <div className="grid w-full grid-cols-3">
          <button
            onClick={() => setActiveTab('partidos')}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'partidos'
                ? 'text-primary border-b-2 border-primary'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Partidos
          </button>
          <button
            onClick={() => setActiveTab('presidenciales')}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'presidenciales'
                ? 'text-primary border-b-2 border-primary'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Planchas Presidenciales
          </button>
          <button
            onClick={() => setActiveTab('propuestas')}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === 'propuestas'
                ? 'text-primary border-b-2 border-primary'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Planes de Gobierno
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {/* Political Parties Tab */}
        {activeTab === 'partidos' && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <PartyCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parties.map((party) => (
                  <div
                    key={party.id}
                    onClick={() => handlePartyClick(party.id)}
                    className={`bg-white rounded-xl neomorph-shadow p-6 cursor-pointer transition-all hover:shadow-lg relative ${
                      selectedParty === party.id ? 'ring-2' : ''
                    }`}
                    style={{
                      borderLeft: `4px solid ${party.color}`,
                      ...(selectedParty === party.id && { 
                        outline: `2px solid ${party.color}`,
                        outlineOffset: '2px'
                      }),
                    }}
                  >
                    {/* Botón de descarga */}
                    <button
                      onClick={(e) => handleDownloadParty(party.id, e)}
                      disabled={downloadingParty === party.id}
                      className={`absolute top-4 right-4 p-2 rounded-lg transition-all ${
                        isDownloaded(party.id)
                          ? 'bg-green-100 text-green-700'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      } ${downloadingParty === party.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                      title={isDownloaded(party.id) ? 'Descargado para offline' : 'Descargar para offline'}
                    >
                      {downloadingParty === party.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
                      ) : isDownloaded(party.id) ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </button>

                    <div className="flex items-start gap-4">
                      {/* Logo o iniciales */}
                      {party.logo && isOnline ? (
                        <img
                          src={party.logo}
                          alt={party.name}
                          className="w-14 h-14 rounded-lg object-cover"
                          onError={(e) => {
                            // Si falla la imagen, mostrar iniciales
                            e.currentTarget.style.display = 'none'
                            const fallback = e.currentTarget.nextElementSibling as HTMLElement
                            if (fallback) fallback.style.display = 'flex'
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-14 h-14 rounded-lg flex items-center justify-center text-white font-bold text-lg ${
                          party.logo && isOnline ? 'hidden' : ''
                        }`}
                        style={{ backgroundColor: party.color }}
                      >
                        {party.acronym}
                      </div>
                      <div className="flex-1 pr-8">
                        <h3 className="font-bold text-lg" style={{ color: '#15376a' }}>
                          {party.name}
                        </h3>
                        <p className="text-xs text-neutral-500 mb-2">Fundado en {party.foundedYear}</p>
                        <p className="text-sm text-neutral-600">{party.description}</p>
                        {party.ideologia && (
                          <p className="text-xs text-neutral-500 mt-2">Ideología: {party.ideologia}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Presidential Candidates Tab */}
        {activeTab === 'presidenciales' && (
          <div className="space-y-4">
            {!selectedParty ? (
              <div className="text-center py-12 text-neutral-500">
                <p className="mb-2">Selecciona un partido para ver sus planchas presidenciales</p>
                <button
                  onClick={() => setActiveTab('partidos')}
                  className="text-primary hover:underline font-medium"
                >
                  Ver Partidos
                </button>
              </div>
            ) : loadingDetails ? (
              <PresidentialCandidateSkeleton />
            ) : presidentialCandidates.length > 0 ? (
              presidentialCandidates.map((plancha) => (
                <div
                  key={plancha.id}
                  className="bg-white rounded-xl neomorph-shadow p-6 border-l-4"
                  style={{
                    borderColor: parties.find((p) => p.id === selectedParty)?.color || '#15376a',
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-1">Candidato</h4>
                        <h3 className="text-lg font-bold" style={{ color: '#15376a' }}>
                          {plancha.presidente.nombre}
                        </h3>
                        {plancha.presidente.foto && isOnline ? (
                          <img
                            src={plancha.presidente.foto}
                            alt={plancha.presidente.nombre}
                            className="w-20 h-20 rounded-lg object-cover mt-2"
                            onError={(e) => { e.currentTarget.style.display = 'none' }}
                          />
                        ) : null}
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-1">Vicepresidentes</h4>
                        <p className="text-sm text-neutral-700">
                          {plancha.vicepresidente1?.nombre || 'No definido'}
                        </p>
                        {plancha.vicepresidente2 && (
                          <p className="text-sm text-neutral-700">
                            {plancha.vicepresidente2.nombre}
                          </p>
                        )}
                      </div>
                      <Badge style={{ backgroundColor: parties.find((p) => p.id === selectedParty)?.color }}>
                        {parties.find((p) => p.id === selectedParty)?.name}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Biografía</h4>
                        <p className="text-sm text-neutral-700">
                          {plancha.presidente.biografia || 'No disponible'}
                        </p>
                      </div>
                    </div>

                    <div>
                      {plancha.planGobiernoUrl && isOnline ? (
                        <a
                          href={plancha.planGobiernoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                        >
                          <FileText className="w-4 h-4" />
                          Ver Plan de Gobierno
                        </a>
                      ) : plancha.planGobiernoUrl && !isOnline ? (
                        <div className="flex items-center gap-2 px-4 py-2 bg-neutral-100 text-neutral-500 rounded-lg text-sm">
                          <WifiOff className="w-4 h-4" />
                          Disponible solo en línea
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-neutral-500">
                <p>No hay planchas presidenciales registradas para este partido</p>
              </div>
            )}
          </div>
        )}

        {/* Government Plans Tab - Propuestas del Presidente */}
        {activeTab === 'propuestas' && (
          <div className="space-y-4">
            {!selectedParty ? (
              <div className="text-center py-12 text-neutral-500">
                <p className="mb-2">Selecciona un partido para ver las propuestas de su candidato presidencial</p>
                <button
                  onClick={() => setActiveTab('partidos')}
                  className="text-primary hover:underline font-medium"
                >
                  Ver Partidos
                </button>
              </div>
            ) : loadingDetails ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <GovernmentPlanSkeleton key={i} />
                ))}
              </div>
            ) : presidentialProposals.length > 0 ? (
              <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-6">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 mt-1" style={{ color: '#bf0909' }} />
                  <div>
                    <h3 className="font-bold" style={{ color: '#15376a' }}>
                      Propuestas del Candidato Presidencial por Sector
                    </h3>
                    <p className="text-sm text-neutral-600 mt-1">
                      Consulta las propuestas de {presidentialCandidates[0]?.presidente.nombre || 'el candidato presidencial'} de {parties.find((p) => p.id === selectedParty)?.name} organizadas por sector
                    </p>
                  </div>
                </div>
                
                {/* Agrupar propuestas por sector */}
                {(() => {
                  const proposalsBySector = presidentialProposals.reduce((acc, prop) => {
                    const sector = prop.sector || 'General'
                    if (!acc[sector]) {
                      acc[sector] = []
                    }
                    acc[sector].push(prop)
                    return acc
                  }, {} as Record<string, CandidateProposal[]>)

                  const sectors = Object.keys(proposalsBySector).sort()

                  return (
                    <div className="space-y-6 mt-4">
                      {sectors.map((sector) => (
                        <div key={sector} className="border-l-4 pl-4" style={{ borderColor: parties.find((p) => p.id === selectedParty)?.color || '#15376a' }}>
                          <h4 className="font-bold text-lg mb-3" style={{ color: '#15376a' }}>
                            {sector}
                          </h4>
                          <div className="space-y-3">
                            {proposalsBySector[sector].map((propuesta) => (
                              <div
                                key={propuesta.id}
                                className="p-4 rounded-lg border-2 border-neutral-200 hover:border-primary transition-colors bg-neutral-50"
                              >
                                <p className="text-sm text-neutral-700 leading-relaxed">
                                  {propuesta.descripcion}
                                </p>
                                {propuesta.fuenteUrl && isOnline && (
                                  <a
                                    href={propuesta.fuenteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary hover:underline mt-2 inline-block"
                                  >
                                    Ver fuente
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
            ) : (
              <div className="text-center py-12 text-neutral-500">
                <p>No hay propuestas registradas para el candidato presidencial de este partido</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
