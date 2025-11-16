'use client'

import { useState } from 'react'
import { politicalParties, presidentialCandidates } from '../../libs/index/electoral-data'
import { Building2, Users, FileText } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs'

export default function PoliticalPartiesPage() {
  const [selectedParty, setSelectedParty] = useState<string | null>(null)

  const presidentialForParty = presidentialCandidates.filter(
    (c) => !selectedParty || c.partyId === selectedParty
  )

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

      <Tabs defaultValue="partidos" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="partidos">Partidos</TabsTrigger>
          <TabsTrigger value="presidenciales">Planchas Presidenciales</TabsTrigger>
          <TabsTrigger value="propuestas">Planes de Gobierno</TabsTrigger>
        </TabsList>

        {/* Political Parties */}
        <TabsContent value="partidos" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {politicalParties.map((party) => (
              <div
                key={party.id}
                onClick={() => setSelectedParty(party.id)}
                className={`bg-white rounded-xl neomorph-shadow p-6 cursor-pointer transition-all hover:shadow-lg ${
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
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: party.color }}
                  >
                    {party.acronym}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg" style={{ color: '#15376a' }}>
                      {party.name}
                    </h3>
                    <p className="text-xs text-neutral-500 mb-2">Fundado en {party.foundedYear}</p>
                    <p className="text-sm text-neutral-600">{party.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Presidential Candidates */}
        <TabsContent value="presidenciales" className="space-y-4 mt-4">
          {presidentialForParty.length > 0 ? (
            presidentialForParty.map((candidate) => (
              <div
                key={candidate.id}
                className="bg-white rounded-xl neomorph-shadow p-6 border-l-4"
                style={{
                  borderColor: politicalParties.find((p) => p.id === candidate.partyId)?.color,
                }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-1">Candidato</h4>
                      <h3 className="text-lg font-bold" style={{ color: '#15376a' }}>
                        {candidate.name}
                      </h3>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-1">Vicecandidato</h4>
                      <p className="text-sm text-neutral-700">{candidate.vicepresident}</p>
                    </div>
                    <Badge style={{ backgroundColor: politicalParties.find((p) => p.id === candidate.partyId)?.color }}>
                      {candidate.party}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Experiencia</h4>
                      <p className="text-sm text-neutral-700">{candidate.experience}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-2">Educación</h4>
                      <ul className="space-y-1">
                        {candidate.education.map((edu, idx) => (
                          <li key={idx} className="text-sm text-neutral-600">
                            • {edu}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-neutral-500 uppercase mb-3">Propuestas principales</h4>
                    <ul className="space-y-2">
                      {candidate.proposals.map((proposal, idx) => (
                        <li
                          key={idx}
                          className="text-sm p-2 rounded-lg"
                          style={{ backgroundColor: '#f0f0f0' }}
                        >
                          {proposal}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-neutral-500">Selecciona un partido para ver sus candidatos</div>
          )}
        </TabsContent>

        {/* Government Plans */}
        <TabsContent value="propuestas" className="space-y-4 mt-4">
          <div className="bg-white rounded-xl neomorph-shadow p-6 space-y-6">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 mt-1" style={{ color: '#bf0909' }} />
              <div>
                <h3 className="font-bold" style={{ color: '#15376a' }}>
                  Planes de Gobierno por Sector
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  Consulta las propuestas de cada agrupación política en diferentes áreas
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {['Educación', 'Salud', 'Economía', 'Infraestructura', 'Medio Ambiente', 'Seguridad'].map(
                (sector) => (
                  <div
                    key={sector}
                    className="p-4 rounded-lg border-2 border-neutral-200 hover:border-primary transition-colors cursor-pointer"
                  >
                    <p className="font-semibold" style={{ color: '#15376a' }}>
                      {sector}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">Propuestas y planes de acción</p>
                  </div>
                )
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
