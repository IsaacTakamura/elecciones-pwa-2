'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useCandidates } from '../../hooks/useCandidates'
import { useComparison } from '../../hooks/useComparison'
import { usePoliticalParties } from '../../hooks/usePoliticalParties'
import { Scale, X, ExternalLink, Lightbulb, FileText, Filter } from 'lucide-react'
import { Badge } from '../../components/ui/badge'

export default function ComparisonPage() {
  const { candidates, isLoading: isLoadingCandidates } = useCandidates()
  const { comparisonData, isLoading: isLoadingComparison, loadComparison } = useComparison()
  const { parties } = usePoliticalParties()
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([])
  const [partyFilter1, setPartyFilter1] = useState<string | null>(null)
  const [partyFilter2, setPartyFilter2] = useState<string | null>(null)

  // Obtener partidos únicos de los candidatos
  const availableParties = useMemo(() => {
    const partyIds = new Set(candidates.map(c => c.partyId).filter(Boolean))
    return parties.filter(p => partyIds.has(p.id))
  }, [candidates, parties])

  // Filtrar candidatos por partido para cada sección
  const filteredCandidates1 = useMemo(() => {
    if (!partyFilter1) return candidates
    return candidates.filter(c => c.partyId === partyFilter1)
  }, [candidates, partyFilter1])

  const filteredCandidates2 = useMemo(() => {
    if (!partyFilter2) return candidates
    return candidates.filter(c => c.partyId === partyFilter2)
  }, [candidates, partyFilter2])

  // Cargar el primer candidato por defecto cuando se cargan los candidatos
  useEffect(() => {
    if (candidates.length > 0 && selectedCandidates.length === 0) {
      setSelectedCandidates([candidates[0].id])
    }
  }, [candidates, selectedCandidates.length])

  // Cargar datos de comparación cuando cambian los candidatos seleccionados
  useEffect(() => {
    if (selectedCandidates.length > 0) {
      loadComparison(selectedCandidates)
    }
  }, [selectedCandidates, loadComparison])

  const toggleCandidate = useCallback((candidateId: string, section: 1 | 2) => {
    if (section === 1) {
      // Si el candidato ya está seleccionado, quitarlo
      if (selectedCandidates[0] === candidateId) {
        setSelectedCandidates(selectedCandidates.slice(1))
      } else {
        // Reemplazar el primer candidato
        setSelectedCandidates([candidateId, selectedCandidates[1]].filter(Boolean))
      }
    } else {
      // Si el candidato ya está seleccionado, quitarlo
      if (selectedCandidates[1] === candidateId) {
        setSelectedCandidates([selectedCandidates[0]].filter(Boolean))
      } else {
        // Reemplazar el segundo candidato
        setSelectedCandidates([selectedCandidates[0], candidateId].filter(Boolean))
      }
    }
  }, [selectedCandidates])

  // Obtener todos los sectores únicos de propuestas y planes
  const allSectors = useMemo(() => {
    const sectors = new Set<string>()
    comparisonData.forEach(candidate => {
      candidate.proposals.forEach(prop => sectors.add(prop.sector))
      candidate.partyPlans.forEach(plan => sectors.add(plan.sector))
    })
    return Array.from(sectors).sort()
  }, [comparisonData])

  const candidate1 = selectedCandidates[0] ? candidates.find(c => c.id === selectedCandidates[0]) : null
  const candidate2 = selectedCandidates[1] ? candidates.find(c => c.id === selectedCandidates[1]) : null

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-xl neomorph-shadow"
            style={{ backgroundColor: '#f0f0f0' }}
          >
            <Scale className="w-6 h-6" style={{ color: '#15376a' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Comparador de Propuestas
            </h1>
            <p className="text-neutral-600">Compara las propuestas de hasta 2 candidatos</p>
          </div>
        </div>
      </div>

      {/* Selection - Two Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidato 1 */}
        <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-4">
          <div className="space-y-3">
            <h3 className="font-semibold text-lg" style={{ color: '#15376a' }}>
              Candidato 1
            </h3>
            
            {/* Filtro por partido - Sección 1 */}
            <div className="flex items-center gap-3">
              <Filter className="w-4 h-4 text-neutral-500 shrink-0" />
              <div className="flex-1">
                <select
                  value={partyFilter1 || ''}
                  onChange={(e) => setPartyFilter1(e.target.value || null)}
                  className="w-full px-3 py-2 rounded-lg border-2 border-neutral-200 focus:border-primary focus:outline-none transition-colors bg-white text-sm"
                >
                  <option value="">Todos los partidos</option>
                  {availableParties.map((party) => (
                    <option key={party.id} value={party.id}>
                      {party.name}
                    </option>
                  ))}
                </select>
              </div>
              {partyFilter1 && (
                <button
                  onClick={() => setPartyFilter1(null)}
                  className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 transition-colors shrink-0"
                  title="Limpiar filtro"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Candidato seleccionado */}
            {candidate1 && (
              <div className="p-3 rounded-lg bg-primary text-white">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{candidate1.name}</span>
                  <button
                    onClick={() => toggleCandidate(candidate1.id, 1)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs opacity-90 mt-1">{candidate1.party}</p>
              </div>
            )}
          </div>

          {isLoadingCandidates ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-neutral-200 border-t-primary"></div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredCandidates1.length === 0 ? (
                <p className="text-center py-4 text-sm text-neutral-500">
                  No hay candidatos disponibles para el filtro seleccionado
                </p>
              ) : (
                filteredCandidates1.map((candidate) => {
                  const isSelected = selectedCandidates[0] === candidate.id
                  return (
                    <button
                      key={candidate.id}
                      onClick={() => toggleCandidate(candidate.id, 1)}
                      disabled={isSelected}
                      className={`w-full p-3 rounded-lg transition-all text-sm text-left ${
                        isSelected
                          ? 'bg-primary/20 border-2 border-primary cursor-default'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{candidate.name}</p>
                          <p className="text-xs text-neutral-500 truncate">{candidate.party}</p>
                        </div>
                        {isSelected && (
                          <div className="ml-2 shrink-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>

        {/* Candidato 2 */}
        <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-4">
          <div className="space-y-3">
            <h3 className="font-semibold text-lg" style={{ color: '#15376a' }}>
              Candidato 2
            </h3>
            
            {/* Filtro por partido - Sección 2 */}
            <div className="flex items-center gap-3">
              <Filter className="w-4 h-4 text-neutral-500 shrink-0" />
              <div className="flex-1">
                <select
                  value={partyFilter2 || ''}
                  onChange={(e) => setPartyFilter2(e.target.value || null)}
                  className="w-full px-3 py-2 rounded-lg border-2 border-neutral-200 focus:border-primary focus:outline-none transition-colors bg-white text-sm"
                >
                  <option value="">Todos los partidos</option>
                  {availableParties.map((party) => (
                    <option key={party.id} value={party.id}>
                      {party.name}
                    </option>
                  ))}
                </select>
              </div>
              {partyFilter2 && (
                <button
                  onClick={() => setPartyFilter2(null)}
                  className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 transition-colors shrink-0"
                  title="Limpiar filtro"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Candidato seleccionado */}
            {candidate2 && (
              <div className="p-3 rounded-lg bg-primary text-white">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{candidate2.name}</span>
                  <button
                    onClick={() => toggleCandidate(candidate2.id, 2)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs opacity-90 mt-1">{candidate2.party}</p>
              </div>
            )}
          </div>

          {isLoadingCandidates ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-neutral-200 border-t-primary"></div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredCandidates2.length === 0 ? (
                <p className="text-center py-4 text-sm text-neutral-500">
                  No hay candidatos disponibles para el filtro seleccionado
                </p>
              ) : (
                filteredCandidates2.map((candidate) => {
                  const isSelected = selectedCandidates[1] === candidate.id
                  return (
                    <button
                      key={candidate.id}
                      onClick={() => toggleCandidate(candidate.id, 2)}
                      disabled={isSelected}
                      className={`w-full p-3 rounded-lg transition-all text-sm text-left ${
                        isSelected
                          ? 'bg-primary/20 border-2 border-primary cursor-default'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{candidate.name}</p>
                          <p className="text-xs text-neutral-500 truncate">{candidate.party}</p>
                        </div>
                        {isSelected && (
                          <div className="ml-2 shrink-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Comparison Table */}
      {isLoadingComparison ? (
        <div className="bg-white rounded-xl neomorph-shadow p-12 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-primary"></div>
        </div>
      ) : comparisonData.length > 0 ? (
        <div className="space-y-4">
          {/* Información básica */}
          <div className="bg-white rounded-xl neomorph-shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  <tr className="border-b border-neutral-200">
                    <td className="p-4 font-semibold" style={{ color: '#15376a', width: '25%' }}>
                      Nombre
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center font-semibold text-sm">
                        {candidate.name}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                      Posición
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center text-sm">
                        {candidate.position}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-neutral-200">
                    <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                      Partido
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center text-sm">
                        {candidate.party}
                      </td>
                    ))}
                  </tr>

                  <tr className="border-b border-neutral-200 bg-neutral-50">
                    <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                      Experiencia
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center text-xs">
                        {candidate.experience || 'No disponible'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Propuestas por sector */}
          {allSectors.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold" style={{ color: '#15376a' }}>
                Propuestas por Sector
              </h2>
              {allSectors.map((sector) => (
                <div key={sector} className="bg-white rounded-xl neomorph-shadow overflow-hidden">
                  <div className="p-4 bg-neutral-50 border-b border-neutral-200">
                    <h3 className="font-semibold text-sm" style={{ color: '#15376a' }}>
                      {sector}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <tbody>
                        {comparisonData.map((candidate, idx) => {
                          const candidateProposals = candidate.proposals.filter(p => p.sector === sector)
                          const partyPlans = candidate.partyPlans.filter(p => p.sector === sector)
                          const allItems = [...candidateProposals, ...partyPlans]

                          return (
                            <tr key={candidate.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50'}>
                              <td className="p-4 font-medium text-sm" style={{ color: '#15376a', width: '25%' }}>
                                {candidate.name}
                              </td>
                              <td className="p-4">
                                {allItems.length > 0 ? (
                                  <div className="space-y-2">
                                    {allItems.map((item, itemIdx) => (
                                      <div key={itemIdx} className="text-xs space-y-1">
                                        <div className="flex items-start gap-2">
                                          {item.description ? (
                                            <Lightbulb className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                          ) : (
                                            <FileText className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                          )}
                                          <div className="flex-1">
                                            <p className="text-neutral-700">
                                              {item.description || item.content || 'Sin descripción'}
                                            </p>
                                            {item.sourceUrl && (
                                              <a
                                                href={item.sourceUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:underline text-xs mt-1 flex items-center gap-1"
                                              >
                                                Ver fuente
                                                <ExternalLink className="w-3 h-3" />
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs text-neutral-400">Sin propuestas en este sector</p>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Resumen de propuestas */}
          <div className="bg-white rounded-xl neomorph-shadow overflow-hidden">
            <div className="p-4 bg-neutral-50 border-b border-neutral-200">
              <h3 className="font-semibold text-sm" style={{ color: '#15376a' }}>
                Resumen de Propuestas
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  <tr className="border-b border-neutral-200">
                    <td className="p-4 font-semibold text-sm" style={{ color: '#15376a', width: '25%' }}>
                      Total de Propuestas
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center text-sm">
                        <Badge>{candidate.proposals.length}</Badge>
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-neutral-50">
                    <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                      Planes de Gobierno del Partido
                    </td>
                    {comparisonData.map((candidate) => (
                      <td key={candidate.id} className="p-4 text-center text-sm">
                        <Badge>{candidate.partyPlans.length}</Badge>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : selectedCandidates.length > 0 ? (
        <div className="bg-white rounded-xl neomorph-shadow p-12 text-center">
          <p className="text-neutral-500">No se encontraron datos para comparar</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl neomorph-shadow p-12 text-center">
          <Scale className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
          <p className="text-neutral-500">Selecciona 2 candidatos para comenzar la comparación</p>
        </div>
      )}
    </div>
  )
}
