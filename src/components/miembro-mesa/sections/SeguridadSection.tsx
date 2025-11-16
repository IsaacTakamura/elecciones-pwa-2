'use client'

import React from 'react'
import { Shield, AlertTriangle, Phone } from 'lucide-react'
import { type InformacionCompletaMiembroMesa } from '../../../services/supabase/miembro-mesa.service'

interface SeguridadSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

export default function SeguridadSection({ informacion }: SeguridadSectionProps) {
  return (
    <div className="space-y-4">
      {/* Protocolos básicos */}
      <div className="bg-white border border-neutral-200 rounded-lg p-4">
        <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
          <Shield className="w-5 h-5" />
          Protocolos de Seguridad
        </h4>
        <ul className="space-y-2 text-sm text-neutral-700">
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">•</span>
            <span>Verificar que el DNI sea original y vigente</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">•</span>
            <span>Mantener la calma en todo momento</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">•</span>
            <span>Custodiar urnas en todo momento</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">•</span>
            <span>Documentar incidentes en acta</span>
          </li>
        </ul>
      </div>

      {/* Contactos de emergencia */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
        <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
          <Phone className="w-5 h-5" />
          Contactos de Emergencia
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-white rounded border border-neutral-200">
            <span className="text-sm font-medium text-neutral-800">ONPE</span>
            <a href="tel:0800-1-7673" className="text-sm font-bold text-primary">0800-1-7673</a>
          </div>
          <div className="flex items-center justify-between p-2 bg-white rounded border border-neutral-200">
            <span className="text-sm font-medium text-neutral-800">Policía Nacional</span>
            <a href="tel:105" className="text-sm font-bold text-primary">105</a>
          </div>
        </div>
      </div>

      {/* Irregularidades */}
      <div className="bg-white border border-neutral-200 rounded-lg p-4">
        <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
          <AlertTriangle className="w-5 h-5" />
          Ante Irregularidades
        </h4>
        <p className="text-sm text-neutral-700">
          Documenta el hecho en acta y notifica inmediatamente a las autoridades electorales.
        </p>
      </div>
    </div>
  )
}
