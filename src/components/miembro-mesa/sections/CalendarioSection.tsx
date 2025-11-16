'use client'

import React from 'react'
import { FileText, Calendar } from 'lucide-react'
import { type InformacionCompletaMiembroMesa } from '../../../services/supabase/miembro-mesa.service'

interface CalendarioSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

export default function CalendarioSection({ informacion }: CalendarioSectionProps) {
  const { tareasAsignadas } = informacion

  // Usar tareas asignadas como fuente principal
  const tareas = tareasAsignadas || []

  if (tareas.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
        <p className="text-neutral-600 mb-2">No tienes tareas asignadas en este momento</p>
        <p className="text-sm text-neutral-500">
          Las tareas se asignarán según tu rol y responsabilidades como miembro de mesa
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">

      {tareas.map((item) => {
        if (!item.tarea) return null

        return (
          <div
            key={item.id}
            className="border border-neutral-200 rounded-lg p-4 bg-white"
          >
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-semibold text-neutral-800 mb-1">{item.tarea.titulo}</h5>
                {item.tarea.descripcion && (
                  <p className="text-sm text-neutral-600">{item.tarea.descripcion}</p>
                )}
              </div>
            </div>
          </div>
        )
      })}

    </div>
  )
}

