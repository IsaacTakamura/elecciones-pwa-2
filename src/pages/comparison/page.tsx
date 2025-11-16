'use client'

import { useState } from 'react'
import { candidates } from '../../libs/index/electoral-data'
import { Scale, Plus, X } from 'lucide-react'
import { Button } from '../../components/ui/button'         

export default function ComparisonPage() {
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([candidates[0].id])

  const selectedData = candidates.filter((c) => selectedCandidates.includes(c.id))

  const toggleCandidate = (candidateId: string) => {
    if (selectedCandidates.includes(candidateId)) {
      setSelectedCandidates(selectedCandidates.filter((id) => id !== candidateId))
    } else if (selectedCandidates.length < 4) {
      setSelectedCandidates([...selectedCandidates, candidateId])
    }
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
            <Scale className="w-6 h-6" style={{ color: '#15376a' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Comparador de Propuestas
            </h1>
            <p className="text-neutral-600">Compara las propuestas de hasta 4 candidatos</p>
          </div>
        </div>
      </div>

      {/* Selection */}
      <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-4">
        <h3 className="font-semibold" style={{ color: '#15376a' }}>
          Selecciona candidatos para comparar
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {candidates.map((candidate) => (
            <button
              key={candidate.id}
              onClick={() => toggleCandidate(candidate.id)}
              className={`p-3 rounded-lg transition-all text-sm font-medium ${
                selectedCandidates.includes(candidate.id)
                  ? 'bg-primary text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
              disabled={selectedCandidates.length >= 4 && !selectedCandidates.includes(candidate.id)}
            >
              {candidate.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Table */}
      {selectedData.length > 0 && (
        <div className="bg-white rounded-xl neomorph-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-semibold" style={{ color: '#15376a', width: '20%' }}>
                    Nombre
                  </td>
                  {selectedData.map((candidate) => (
                    <td key={candidate.id} className="p-4 text-center font-semibold text-sm">
                      {candidate.name}
                    </td>
                  ))}
                </tr>

                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                    Posición
                  </td>
                  {selectedData.map((candidate) => (
                    <td key={candidate.id} className="p-4 text-center text-sm">
                      {candidate.position}
                    </td>
                  ))}
                </tr>

                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                    Partido
                  </td>
                  {selectedData.map((candidate) => (
                    <td key={candidate.id} className="p-4 text-center text-sm">
                      {candidate.party}
                    </td>
                  ))}
                </tr>

                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                    Experiencia
                  </td>
                  {selectedData.map((candidate) => (
                    <td key={candidate.id} className="p-4 text-center text-xs">
                      {candidate.experience}
                    </td>
                  ))}
                </tr>

                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-semibold text-sm" style={{ color: '#15376a' }}>
                    Propuestas principales
                  </td>
                  {selectedData.map((candidate) => (
                    <td key={candidate.id} className="p-4 text-center">
                      <ul className="text-xs space-y-1">
                        {candidate.proposals.slice(0, 2).map((prop, idx) => (
                          <li key={idx} className="text-neutral-600">
                            • {prop.title}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
