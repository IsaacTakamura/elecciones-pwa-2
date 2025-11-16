'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useCandidates } from '../../hooks/useCandidates'
import { useCandidateDetails } from '../../hooks/useCandidateDetails'
import { usePoliticalParties } from '../../hooks/usePoliticalParties'
import { Users, FileText, Calendar, Lightbulb, Newspaper, ExternalLink, Filter, X } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import CandidateListItem from '../../components/candidates/CandidateListItem'
import { CandidateListItemSkeleton, CandidateDetailSkeleton, CandidateProposalSkeleton } from '../../components/ui/candidate-skeleton'
import TikTokNewsFeed from '../../components/news/TikTokNewsFeed'
import { useOfflineSync } from '../../hooks/use-offline-sync'
import type { Candidate } from '../../mockups/electoral-data'

export default function CandidatesPage() {
  const { candidates, isLoading: isLoadingCandidates } = useCandidates()
  const { candidate: selectedCandidate, candidateNews, isLoading: isLoadingDetails, loadDetails, downloadForOffline, isDownloaded } = useCandidateDetails()
  const { parties } = usePoliticalParties()
  const { isOnline } = useOfflineSync()
  const [activeTab, setActiveTab] = useState<'info' | 'cv' | 'activity' | 'proposals' | 'news'>('info')
  const [selectedPartyFilter, setSelectedPartyFilter] = useState<string | null>(null)
  const [downloadingCandidate, setDownloadingCandidate] = useState<string | null>(null)

  // Filtrar candidatos por partido
  const filteredCandidates = useMemo(() => {
    if (!selectedPartyFilter) return candidates
    return candidates.filter(c => c.partyId === selectedPartyFilter)
  }, [candidates, selectedPartyFilter])

  // Obtener partidos únicos de los candidatos
  const availableParties = useMemo(() => {
    const partyIds = new Set(candidates.map(c => c.partyId).filter(Boolean))
    return parties.filter(p => partyIds.has(p.id))
  }, [candidates, parties])

  // Cargar el primer candidato cuando se cargan los candidatos
  useEffect(() => {
    if (filteredCandidates.length > 0 && !selectedCandidate) {
      loadDetails(filteredCandidates[0].id)
    } else if (filteredCandidates.length > 0 && selectedCandidate) {
      // Si el candidato seleccionado no está en los filtrados, cargar el primero
      const isSelectedInFiltered = filteredCandidates.some(c => c.id === selectedCandidate.id)
      if (!isSelectedInFiltered) {
        loadDetails(filteredCandidates[0].id)
      }
    }
  }, [filteredCandidates, selectedCandidate, loadDetails])

  const handleCandidateSelect = useCallback((candidate: Candidate) => {
    setActiveTab('info')
    loadDetails(candidate.id)
  }, [loadDetails])

  const handleDownloadCandidate = async (candidateId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDownloadingCandidate(candidateId)
    try {
      await downloadForOffline(candidateId)
      // Recargar detalles después de descargar
      if (selectedCandidate?.id === candidateId) {
        await loadDetails(candidateId)
      }
    } catch (err) {
      console.error('Error downloading candidate:', err)
    } finally {
      setDownloadingCandidate(null)
    }
  }

  const positionLabels = useMemo<Record<string, string>>(() => ({
    president: 'Presidente',
    diputado: 'Diputado',
    senador: 'Senador',
    andino: 'Parlamento Andino',
  }), [])

  const isLoading = isLoadingCandidates || isLoadingDetails

  if (isLoadingCandidates) {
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
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-xl neomorph-shadow"
            style={{ backgroundColor: '#f0f0f0' }}
          >
            <Users className="w-6 h-6" style={{ color: '#15376a' }} />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Candidatos
            </h1>
            <p className="text-neutral-600">Conoce en detalle a los candidatos de tu interés</p>
          </div>
        </div>

        {/* Filtro por Partido */}
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-neutral-500" />
          <div className="flex-1">
            <select
              value={selectedPartyFilter || ''}
              onChange={(e) => setSelectedPartyFilter(e.target.value || null)}
              className="w-full px-4 py-2 rounded-lg border-2 border-neutral-200 focus:border-primary focus:outline-none transition-colors bg-white"
            >
              <option value="">Todos los partidos</option>
              {availableParties.map((party) => (
                <option key={party.id} value={party.id}>
                  {party.name}
                </option>
              ))}
            </select>
          </div>
          {selectedPartyFilter && (
            <button
              onClick={() => setSelectedPartyFilter(null)}
              className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 transition-colors"
              title="Limpiar filtro"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filteredCandidates.length === 0 ? (
        <div className="text-center py-12 text-neutral-500">
          <p>No hay candidatos disponibles para el filtro seleccionado</p>
          {selectedPartyFilter && (
            <button
              onClick={() => setSelectedPartyFilter(null)}
              className="mt-4 text-primary hover:underline font-medium"
            >
              Ver todos los candidatos
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Candidates List */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm" style={{ color: '#15376a' }}>
              Candidatos {selectedPartyFilter && `(${filteredCandidates.length})`}
            </h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {isLoadingCandidates ? (
                <>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <CandidateListItemSkeleton key={i} />
                  ))}
                </>
              ) : (
                filteredCandidates.map((candidate) => (
                  <CandidateListItem
                    key={candidate.id}
                    candidate={candidate}
                    isSelected={selectedCandidate?.id === candidate.id}
                    positionLabel={positionLabels[candidate.position]}
                    onClick={() => handleCandidateSelect(candidate)}
                    onDownload={handleDownloadCandidate}
                    isDownloaded={isDownloaded(candidate.id)}
                    isDownloading={downloadingCandidate === candidate.id}
                  />
                ))
              )}
            </div>
          </div>

          {/* Candidate Details */}
          <div className="lg:col-span-2 space-y-4">
            {!selectedCandidate ? (
              <div className="text-center py-12 text-neutral-500">
                <p>Selecciona un candidato para ver sus detalles</p>
              </div>
            ) : (
              <>
                {/* Tabs Navigation */}
                <div className="w-full border-b-2 border-neutral-200">
                  <div className="grid w-full grid-cols-5">
                    <button
                      onClick={() => setActiveTab('info')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${
                        activeTab === 'info'
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Info
                    </button>
                    <button
                      onClick={() => setActiveTab('cv')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${
                        activeTab === 'cv'
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      CV
                    </button>
                    <button
                      onClick={() => setActiveTab('activity')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${
                        activeTab === 'activity'
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Actividad
                    </button>
                    <button
                      onClick={() => setActiveTab('proposals')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${
                        activeTab === 'proposals'
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Propuestas
                    </button>
                    <button
                      onClick={() => setActiveTab('news')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${
                        activeTab === 'news'
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Noticias
                    </button>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="mt-4">
                  {/* Basic Info Tab */}
                  {activeTab === 'info' && (
                    <>
                      {isLoadingDetails && !isOnline ? (
                        <CandidateDetailSkeleton />
                      ) : selectedCandidate ? (
                        <div className="space-y-4">
                          <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-4">
                            <div>
                              <h3 className="text-2xl font-bold" style={{ color: '#15376a' }}>
                                {selectedCandidate.name}
                              </h3>
                              <div className="flex gap-2 mt-2">
                                <Badge style={{ backgroundColor: '#bf0909', color: 'white' }}>
                                  {positionLabels[selectedCandidate.position]}
                                </Badge>
                                <Badge>
                                  {selectedCandidate.party}
                                </Badge>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-neutral-200 space-y-4">
                              <div>
                                <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Experiencia</h4>
                                <p className="text-sm text-neutral-700">{selectedCandidate.experience || 'No disponible'}</p>
                              </div>

                              <div>
                                <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Educación</h4>
                                {selectedCandidate.education.length > 0 ? (
                                  <ul className="space-y-1">
                                    {selectedCandidate.education.map((edu, idx) => (
                                      <li key={idx} className="text-sm text-neutral-700">
                                        • {edu}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-sm text-neutral-500">No disponible</p>
                                )}
                              </div>

                              {selectedCandidate.cv && isOnline && (
                                <Button className="w-full mt-4" style={{ backgroundColor: '#15376a' }}>
                                  <FileText className="w-4 h-4 mr-2" />
                                  Descargar Hoja de Vida
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}

                  {/* CV Tab */}
                  {activeTab === 'cv' && selectedCandidate && (
                    <div className="space-y-4">
                      <div className="bg-white rounded-xl neomorph-shadow p-6 text-center py-12">
                        <FileText className="w-12 h-12 mx-auto text-neutral-300 mb-3" />
                        <p className="text-neutral-500">
                          {selectedCandidate.cv && isOnline ? 'Descargar CV completo' : 'No hay CV disponible'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Recent Activity Tab */}
                  {activeTab === 'activity' && selectedCandidate && (
                    <div className="space-y-3">
                      {isLoadingDetails && !isOnline ? (
                        <CandidateDetailSkeleton />
                      ) : selectedCandidate.recentActivity.length > 0 ? (
                        selectedCandidate.recentActivity.map((activity) => (
                          <div key={activity.id} className="bg-white rounded-xl neomorph-shadow p-4">
                            <div className="flex items-start gap-3">
                              <Calendar className="w-5 h-5 text-primary shrink-0 mt-1" />
                              <div className="flex-1">
                                <h4 className="font-semibold" style={{ color: '#15376a' }}>
                                  {activity.title}
                                </h4>
                                <p className="text-xs text-neutral-500 mt-1">
                                  {new Date(activity.date).toLocaleDateString('es-PE')}
                                </p>
                                <p className="text-sm text-neutral-600 mt-2">{activity.description}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-neutral-500">No hay actividad reciente</div>
                      )}
                    </div>
                  )}

                  {/* Proposals Tab */}
                  {activeTab === 'proposals' && selectedCandidate && (
                    <div className="space-y-3">
                      {isLoadingDetails && !isOnline ? (
                        <>
                          {[1, 2, 3].map((i) => (
                            <CandidateProposalSkeleton key={i} />
                          ))}
                        </>
                      ) : selectedCandidate.proposals.length > 0 ? (
                        selectedCandidate.proposals.map((proposal) => (
                          <div key={proposal.id} className="bg-white rounded-xl neomorph-shadow p-4 space-y-2">
                            <div className="flex items-start gap-2">
                              <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <h4 className="font-semibold" style={{ color: '#15376a' }}>
                                  {proposal.title}
                                </h4>
                                <Badge className="mt-2">{proposal.sector}</Badge>
                              </div>
                            </div>
                            <p className="text-sm text-neutral-700 pl-7">{proposal.description}</p>
                            {proposal.impact && (
                              <p className="text-xs text-neutral-600 pl-7">
                                <strong>Impacto:</strong> {proposal.impact}
                              </p>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-neutral-500">Sin propuestas registradas</div>
                      )}
                    </div>
                  )}

                  {/* News Tab */}
                  {activeTab === 'news' && (
                    <div 
                      className="w-full" 
                      style={{ 
                        minHeight: '400px',
                        height: 'calc(100vh - 280px)',
                        maxHeight: '900px'
                      }}
                    >
                      <TikTokNewsFeed
                        news={candidateNews}
                        isLoading={isLoadingDetails && !isOnline}
                        isOnline={isOnline}
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
