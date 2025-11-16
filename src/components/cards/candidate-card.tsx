'use client'

import { MapPin, Users } from 'lucide-react'

interface CandidateCardProps {
  candidate: {
    id: number
    name: string
    party: string
    position: string
    region: string
    image: string
  }
}

export default function CandidateCard({ candidate }: CandidateCardProps) {
  return (
    <div className="bg-white rounded-xl neomorph-card border border-neutral-200 overflow-hidden hover:shadow-lg transition-all group cursor-pointer">
      {/* Image */}
      <div className="relative h-40 overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(191, 9, 9, 0.2) 0%, rgba(21, 55, 106, 0.2) 100%)' }}>
        <img
          src={candidate.image || "/placeholder.svg"}
          alt={candidate.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-secondary mb-1 line-clamp-2">{candidate.name}</h3>
        <p className="text-primary font-semibold text-sm mb-3">{candidate.party}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <Users className="w-4 h-4 shrink-0" />
            <span>{candidate.position}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{candidate.region}</span>
          </div>
        </div>

        <button 
          className="w-full py-2 rounded-lg text-white font-semibold hover:shadow-md transition-shadow neomorph-button"
          style={{ background: 'linear-gradient(to right, #bf0909, #15376a)' }}
        >
          Ver perfil
        </button>
      </div>
    </div>
  )
}