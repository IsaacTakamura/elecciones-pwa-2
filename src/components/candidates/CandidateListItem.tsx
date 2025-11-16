'use client'

import { memo } from 'react'
import { Download, CheckCircle } from 'lucide-react'
import type { Candidate } from '../../mockups/electoral-data'

interface CandidateListItemProps {
  candidate: Candidate
  isSelected: boolean
  positionLabel: string
  onClick: () => void
  onDownload?: (candidateId: string, e: React.MouseEvent) => void
  isDownloaded?: boolean
  isDownloading?: boolean
}

const CandidateListItem = memo(function CandidateListItem({
  candidate,
  isSelected,
  positionLabel,
  onClick,
  onDownload,
  isDownloaded = false,
  isDownloading = false,
}: CandidateListItemProps) {
  return (
    <div className="relative">
      <button
        onClick={onClick}
        className={`w-full text-left p-3 rounded-lg transition-all ${
          isSelected
            ? 'bg-primary text-white shadow-lg'
            : 'bg-white border-2 border-neutral-200 hover:border-primary'
        }`}
      >
        <p className="font-semibold text-sm pr-8">{candidate.name}</p>
        <p className={`text-xs ${isSelected ? 'opacity-90' : 'opacity-75'}`}>
          {positionLabel}
        </p>
        {candidate.region && (
          <p className={`text-xs ${isSelected ? 'opacity-90' : 'opacity-75'}`}>
            {candidate.region}
          </p>
        )}
      </button>
      
      {onDownload && (
        <button
          onClick={(e) => onDownload(candidate.id, e)}
          disabled={isDownloading}
          className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all ${
            isDownloaded
              ? 'bg-green-100 text-green-700'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          } ${isDownloading ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={isDownloaded ? 'Descargado para offline' : 'Descargar para offline'}
        >
          {isDownloading ? (
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent" />
          ) : isDownloaded ? (
            <CheckCircle className="w-3 h-3" />
          ) : (
            <Download className="w-3 h-3" />
          )}
        </button>
      )}
    </div>
  )
})

export default CandidateListItem


