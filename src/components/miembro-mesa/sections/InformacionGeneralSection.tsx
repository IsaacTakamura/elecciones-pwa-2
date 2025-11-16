'use client'

import React from 'react'
import { User, Award, Hash, CheckCircle, Clock } from 'lucide-react'
import { type InformacionCompletaMiembroMesa } from '../../../services/supabase/miembro-mesa.service'

interface InformacionGeneralSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

export default function InformacionGeneralSection({ informacion }: InformacionGeneralSectionProps) {
  const { miembro, votante, mesa } = informacion

  const getEstadoColor = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'activo':
      case 'confirmado':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'inactivo':
      case 'cancelado':
        return 'bg-red-100 text-red-800 border-red-300'
      default:
        return 'bg-neutral-100 text-neutral-800 border-neutral-300'
    }
  }

  const getTipoColor = (tipo: string) => {
    return tipo === 'titular'
      ? 'bg-blue-100 text-blue-800 border-blue-300'
      : 'bg-purple-100 text-purple-800 border-purple-300'
  }

  return (
    <div className="space-y-4">
      {/* Bienvenida minimalista */}
      <div className="bg-gradient-to-br from-primary/10 via-secondary/5 to-primary/10 rounded-xl p-5 border border-primary/20">
        <h3 className="text-xl font-bold mb-2" style={{ color: '#15376a' }}>
          ¡Bienvenido, Miembro de Mesa!
        </h3>
        <div className="flex items-center gap-4 text-sm text-neutral-600">
          <span>Rol: <strong className="text-neutral-800 capitalize">{miembro.rol}</strong></span>
          <span>•</span>
          <span>Mesa: <strong className="text-neutral-800">{mesa.numero_mesa}</strong></span>
        </div>
      </div>

      {/* Información esencial */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-600 mb-1">Tipo</p>
          <p className="font-semibold text-neutral-800 capitalize">{miembro.tipo}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-600 mb-1">Orden</p>
          <p className="font-semibold text-neutral-800">{miembro.orden}</p>
        </div>
      </div>

      {/* Ubicación mesa */}
      {(mesa.pabellon || mesa.aula || mesa.piso) && (
        <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
          <p className="text-xs text-neutral-600 mb-2">Ubicación en el local</p>
          <div className="flex flex-wrap gap-3 text-sm">
            {mesa.pabellon && <span><strong>Pabellón:</strong> {mesa.pabellon}</span>}
            {mesa.aula && <span><strong>Aula:</strong> {mesa.aula}</span>}
            {mesa.piso && <span><strong>Piso:</strong> {mesa.piso}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

