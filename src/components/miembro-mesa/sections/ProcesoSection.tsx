'use client'

import React from 'react'
import { Clock, CheckCircle, FileText } from 'lucide-react'
import { type InformacionCompletaMiembroMesa } from '../../../services/supabase/miembro-mesa.service'

interface ProcesoSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

const timelineElectoral = [
  { hora: '5:00 AM - 8:00 AM', titulo: 'Instalación de Mesa' },
  { hora: '8:00 AM', titulo: 'Inicio del Sufragio' },
  { hora: '8:00 AM - 4:00 PM', titulo: 'Control Durante Votación' },
  { hora: '4:00 PM', titulo: 'Cierre de Mesa' },
  { hora: '4:00 PM - 6:00 PM', titulo: 'Conteo de Votos' },
  { hora: '6:00 PM', titulo: 'Actas y Documentación' },
]

export default function ProcesoSection({ informacion }: ProcesoSectionProps) {
  const { miembro } = informacion

  return (
    <div className="space-y-4">
      {/* Timeline simplificado */}
      <div className="space-y-3">
        {timelineElectoral.map((item, index) => (
          <div key={index} className="flex items-center gap-4 p-3 bg-white border border-neutral-200 rounded-lg">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-600">{item.hora}</p>
              <p className="font-semibold text-neutral-800">{item.titulo}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Responsabilidades según rol */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
        <h4 className="font-semibold mb-3" style={{ color: '#15376a' }}>
          Responsabilidades como {miembro.rol}
        </h4>
        <ul className="space-y-2 text-sm text-neutral-700">
          {miembro.rol.toLowerCase().includes('presidente') && (
            <>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Dirigir la mesa de votación</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Firmar actas oficiales</span>
              </li>
            </>
          )}
          {miembro.rol.toLowerCase().includes('secretario') && (
            <>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Llevar registro de votantes</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Llenar actas y documentos</span>
              </li>
            </>
          )}
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <span>Verificar identidad de votantes</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <span>Mantener orden durante la jornada</span>
          </li>
        </ul>
      </div>

      {/* Documentos */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
        <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
          <FileText className="w-5 h-5" />
          Documentos Requeridos
        </h4>
        <ul className="space-y-1 text-sm text-neutral-700">
          <li>• DNI original y vigente</li>
          <li>• Lista de votantes de la mesa</li>
          <li>• Materiales electorales</li>
        </ul>
      </div>
    </div>
  )
}
