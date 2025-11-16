'use client'

import React from 'react'
import { FileText, Scale, AlertCircle } from 'lucide-react'
import { type InformacionCompletaMiembroMesa } from '../../../services/supabase/miembro-mesa.service'

interface LegalSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

export default function LegalSection({ informacion }: LegalSectionProps) {
  return (
    <div className="space-y-4">
      {/* Derechos y Deberes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
            <FileText className="w-5 h-5" />
            Derechos
          </h4>
          <ul className="space-y-1 text-sm text-neutral-700">
            <li>• Recibir capacitación adecuada</li>
            <li>• Ser tratado con respeto</li>
            <li>• Tener condiciones de trabajo adecuadas</li>
          </ul>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
            <Scale className="w-5 h-5" />
            Deberes
          </h4>
          <ul className="space-y-1 text-sm text-neutral-700">
            <li>• Asistir puntualmente</li>
            <li>• Cumplir funciones con responsabilidad</li>
            <li>• Mantener neutralidad política</li>
          </ul>
        </div>
      </div>

      {/* Sanciones */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
        <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
          <AlertCircle className="w-5 h-5" />
          Sanciones por Incumplimiento
        </h4>
        <p className="text-sm text-neutral-700">
          La inasistencia sin justificación puede resultar en sanciones administrativas según la normativa electoral vigente.
        </p>
      </div>
    </div>
  )
}
