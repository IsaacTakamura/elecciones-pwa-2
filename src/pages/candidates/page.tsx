'use client'

import { useState } from 'react'
import { candidates } from '../../libs/index/electoral-data'
import { Users, FileText, Calendar, Lightbulb } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs'
import { Button } from '../../components/ui/button';
export default function CandidatesPage() {
  const [selectedCandidate, setSelectedCandidate] = useState(candidates[0])

  const positionLabels: Record<string, string> = {
    president: 'Presidente',
    diputado: 'Diputado',
    senador: 'Senador',
    andino: 'Parlamento Andino',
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
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#15376a' }}>
              Candidatos
            </h1>
            <p className="text-neutral-600">Conoce en detalle a los candidatos de tu interés</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidates List */}
        <div className="space-y-3">
          <h3 className="font-bold text-sm" style={{ color: '#15376a' }}>
            Candidatos
          </h3>
          <div className="space-y-2">
            {candidates.map((candidate) => (
              <button
                key={candidate.id}
                onClick={() => setSelectedCandidate(candidate)}
                className={`w-full text-left p-3 rounded-lg transition-all ${
                  selectedCandidate.id === candidate.id
                    ? 'bg-primary text-white shadow-lg'
                    : 'bg-white border-2 border-neutral-200 hover:border-primary'
                }`}
              >
                <p className="font-semibold text-sm">{candidate.name}</p>
                <p className="text-xs opacity-75">{positionLabels[candidate.position]}</p>
                {candidate.region && <p className="text-xs opacity-75">{candidate.region}</p>}
              </button>
            ))}
          </div>
        </div>

        {/* Candidate Details */}
        <div className="lg:col-span-2 space-y-4">
          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="info">Info</TabsTrigger>
              <TabsTrigger value="cv">CV</TabsTrigger>
              <TabsTrigger value="activity">Actividad</TabsTrigger>
              <TabsTrigger value="proposals">Propuestas</TabsTrigger>
            </TabsList>

            {/* Basic Info */}
            <TabsContent value="info" className="space-y-4 mt-4">
              <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-4">
                <div>
                  <h3 className="text-2xl font-bold" style={{ color: '#15376a' }}>
                    {selectedCandidate.name}
                  </h3>
                  <Badge style={{ marginTop: '8px', backgroundColor: '#bf0909', color: 'white' }}>
                    {positionLabels[selectedCandidate.position]}
                  </Badge>
                  <Badge style={{ marginLeft: '8px', marginTop: '8px' }}>
                    {selectedCandidate.party}
                  </Badge>
                </div>

                <div className="pt-4 border-t border-neutral-200 space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Experiencia</h4>
                    <p className="text-sm text-neutral-700">{selectedCandidate.experience}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Educación</h4>
                    <ul className="space-y-1">
                      {selectedCandidate.education.map((edu, idx) => (
                        <li key={idx} className="text-sm text-neutral-700">
                          • {edu}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedCandidate.cv && (
                    <Button className="w-full mt-4" style={{ backgroundColor: '#15376a' }}>
                      <FileText className="w-4 h-4 mr-2" />
                      Descargar Hoja de Vida
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* CV Tab */}
            <TabsContent value="cv" className="space-y-4 mt-4">
              <div className="bg-white rounded-xl neomorph-shadow p-6 text-center py-12">
                <FileText className="w-12 h-12 mx-auto text-neutral-300 mb-3" />
                <p className="text-neutral-500">
                  {selectedCandidate.cv ? 'Descargar CV completo' : 'No hay CV disponible'}
                </p>
              </div>
            </TabsContent>

            {/* Recent Activity */}
            <TabsContent value="activity" className="space-y-3 mt-4">
              {selectedCandidate.recentActivity.length > 0 ? (
                selectedCandidate.recentActivity.map((activity) => (
                  <div key={activity.id} className="bg-white rounded-xl neomorph-shadow p-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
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
            </TabsContent>

            {/* Proposals */}
            <TabsContent value="proposals" className="space-y-3 mt-4">
              {selectedCandidate.proposals.length > 0 ? (
                selectedCandidate.proposals.map((proposal) => (
                  <div key={proposal.id} className="bg-white rounded-xl neomorph-shadow p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold" style={{ color: '#15376a' }}>
                          {proposal.title}
                        </h4>
                        <Badge className="mt-2">{proposal.sector}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-700 pl-7">{proposal.description}</p>
                    <p className="text-xs text-neutral-600 pl-7">
                      <strong>Impacto:</strong> {proposal.impact}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-neutral-500">Sin propuestas registradas</div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
