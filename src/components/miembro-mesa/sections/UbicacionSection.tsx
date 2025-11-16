'use client'

import React, { useState, useEffect } from 'react'
import { MapPin, Navigation, ExternalLink, Loader2 } from 'lucide-react'
import { type InformacionCompletaMiembroMesa, obtenerUbicacionActual, calcularDistancia } from '../../../services/supabase/miembro-mesa.service'

interface UbicacionSectionProps {
  informacion: InformacionCompletaMiembroMesa
}

export default function UbicacionSection({ informacion }: UbicacionSectionProps) {
  const { local } = informacion

  const openGoogleMaps = () => {
    if (local.latitud && local.longitud) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${local.latitud},${local.longitud}`
      window.open(url, '_blank')
    }
  }

  const openWaze = () => {
    if (local.latitud && local.longitud) {
      const url = `https://waze.com/ul?ll=${local.latitud},${local.longitud}&navigate=yes`
      window.open(url, '_blank')
    }
  }

  // Convertir latitud y longitud a números si vienen como string
  const lat = typeof local.latitud === 'string' ? parseFloat(local.latitud) : local.latitud
  const lon = typeof local.longitud === 'string' ? parseFloat(local.longitud) : local.longitud

  return (
    <div className="space-y-4">
      {/* Información básica */}
      <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
        <h4 className="font-semibold mb-2" style={{ color: '#15376a' }}>{local.nombre}</h4>
        <p className="text-sm text-neutral-600">{local.direccion}</p>
        <p className="text-xs text-neutral-500 mt-1">{local.distrito}, {local.provincia}</p>
      </div>

      {/* Mapa */}
      {lat && lon ? (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <div className="aspect-video bg-neutral-100 relative">
            <iframe
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01},${lat - 0.01},${lon + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lon}`}
            />
          </div>
          <div className="p-3 bg-neutral-50 border-t border-neutral-200 flex gap-2">
            <button
              onClick={openGoogleMaps}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-neutral-300 rounded hover:bg-neutral-50 transition-colors text-sm font-medium"
              style={{ color: '#15376a' }}
            >
              <ExternalLink className="w-4 h-4" />
              Google Maps
            </button>
            <button
              onClick={openWaze}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-neutral-300 rounded hover:bg-neutral-50 transition-colors text-sm font-medium"
              style={{ color: '#15376a' }}
            >
              <ExternalLink className="w-4 h-4" />
              Waze
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-neutral-100 border border-neutral-200 rounded-lg p-8 text-center">
          <MapPin className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
          <p className="text-neutral-600">No hay coordenadas disponibles</p>
        </div>
      )}
    </div>
  )
}

