'use client'

import React, { useState, useEffect } from 'react'
import { X, Search, AlertCircle, CheckCircle, Loader2, MapPin, Calendar, Shield, FileText, Info, Minimize2, Users, Heart } from 'lucide-react'
import { buscarMiembroMesaPorDNI, validarDNI, type InformacionCompletaMiembroMesa } from '../../services/supabase/miembro-mesa.service'
import { useOfflineSync } from '../../hooks/use-offline-sync'
import UbicacionSection from './sections/UbicacionSection'
import CalendarioSection from './sections/CalendarioSection'
import ProcesoSection from './sections/ProcesoSection'
import SeguridadSection from './sections/SeguridadSection'
import LegalSection from './sections/LegalSection'
import InformacionGeneralSection from './sections/InformacionGeneralSection'

interface MiembroMesaModalProps {
  isOpen: boolean
  onClose: () => void
  onMinimize?: () => void
}

type TabType = 'general' | 'ubicacion' | 'calendario' | 'proceso' | 'seguridad' | 'legal'

const tabs: Array<{ id: TabType; label: string; icon: React.ElementType }> = [
  { id: 'general', label: 'Información', icon: Info },
  { id: 'ubicacion', label: 'Ubicación', icon: MapPin },
  { id: 'calendario', label: 'Calendario', icon: Calendar },
  { id: 'proceso', label: 'Proceso Electoral', icon: FileText },
  { id: 'seguridad', label: 'Seguridad', icon: Shield },
  { id: 'legal', label: 'Marco Legal', icon: FileText },
]

export default function MiembroMesaModal({ isOpen, onClose, onMinimize }: MiembroMesaModalProps) {
  const { isOnline } = useOfflineSync()
  const [dni, setDni] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [informacion, setInformacion] = useState<InformacionCompletaMiembroMesa | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('general')
  const [noEsMiembro, setNoEsMiembro] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setDni('')
      setError(null)
      setInformacion(null)
      setNoEsMiembro(false)
      setActiveTab('general')
    }
  }, [isOpen])

  const handleSearch = async () => {
    if (!dni.trim()) {
      setError('Por favor, ingresa tu DNI')
      return
    }

    if (!validarDNI(dni)) {
      setError('El DNI debe tener 8 dígitos')
      return
    }

    setIsSearching(true)
    setError(null)
    setInformacion(null)
    setNoEsMiembro(false)

    try {
      const data = await buscarMiembroMesaPorDNI(dni.trim())
      if (data) {
        setInformacion(data)
        setError(null)
        setNoEsMiembro(false)
      } else {
        // No es miembro de mesa (DNI no existe en votante o no tiene información de miembro)
        setNoEsMiembro(true)
        setError(null)
      }
    } catch (err: any) {
      console.error('Error buscando miembro de mesa:', err)
      setError(err.message || 'Error al buscar información. Por favor, intenta nuevamente.')
      setNoEsMiembro(false)
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSearching) {
      handleSearch()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className={`bg-white rounded-xl p-6 w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col neomorph-shadow animate-in fade-in zoom-in-95 ${
        informacion ? 'max-w-6xl' : 'max-w-2xl'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white"
              style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}>
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
              Verificar Miembro de Mesa
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {informacion && onMinimize && (
              <button
                onClick={onMinimize}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                title="Minimizar"
              >
                <Minimize2 className="w-5 h-5 text-neutral-600" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              title="Cerrar"
            >
              <X className="w-5 h-5 text-neutral-600" />
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto">
          {noEsMiembro ? (
            /* Mensaje cuando no es miembro de mesa */
            <div className="space-y-6 py-8">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-4xl font-bold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                  <Heart className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold mb-3" style={{ color: '#15376a' }}>
                  No eres miembro de mesa
                </h3>
                <p className="text-lg text-neutral-700 mb-6 max-w-2xl mx-auto">
                  Tu DNI no está registrado como miembro de mesa electoral. Esto significa que puedes ejercer tu derecho al voto de manera normal.
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 max-w-2xl mx-auto">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg mb-2" style={{ color: '#15376a' }}>
                      ¡Infórmate sobre los partidos políticos!
                    </h4>
                    <p className="text-neutral-700 mb-4">
                      Antes de votar, es importante conocer las propuestas, candidatos y planes de gobierno de cada agrupación política. Esto te ayudará a tomar una decisión informada y consciente.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-neutral-800 mb-1">Explora las Agrupaciones Políticas</p>
                      <p className="text-sm text-neutral-600">Conoce los partidos políticos y sus propuestas</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-neutral-800 mb-1">Compara Candidatos</p>
                      <p className="text-sm text-neutral-600">Revisa y compara las propuestas de cada candidato</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-neutral-800 mb-1">Lee las Noticias Electorales</p>
                      <p className="text-sm text-neutral-600">Mantente informado sobre el proceso electoral</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-lg font-medium text-neutral-800 mb-2">
                  <Heart className="w-5 h-5 inline-block mr-2 text-red-500" />
                  Te deseamos un voto consciente e informado
                </p>
                <p className="text-sm text-neutral-600">
                  Tu participación ciudadana es fundamental para la democracia
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-4">
                <button
                  onClick={() => {
                    setNoEsMiembro(false)
                    setDni('')
                  }}
                  className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Buscar otro DNI
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-neutral-100 text-neutral-700 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          ) : !informacion ? (
            /* Búsqueda inicial */
            <div className="space-y-6">
              <div className="text-center py-4">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center text-4xl font-bold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}>
                  <Search className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold mb-2" style={{ color: '#15376a' }}>
                  Verifica si eres Miembro de Mesa
                </h3>
                <p className="text-sm text-neutral-600">
                  Ingresa tu DNI para consultar tu información como miembro de mesa electoral
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                    Número de DNI
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={dni}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '')
                        if (value.length <= 8) {
                          setDni(value)
                          setError(null)
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="Ej: 12345678"
                      maxLength={8}
                      className="flex-1 px-4 py-3 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors text-lg"
                      disabled={isSearching || !isOnline}
                    />
                    <button
                      onClick={handleSearch}
                      disabled={isSearching || !isOnline || !dni.trim()}
                      className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Buscando...
                        </>
                      ) : (
                        <>
                          <Search className="w-5 h-5" />
                          Buscar
                        </>
                      )}
                    </button>
                  </div>
                  {error && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}
                  {!isOnline && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                      <p className="text-sm text-yellow-700">
                        Se requiere conexión a internet para verificar tu información
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Información del miembro */
            <div className="space-y-6">
              {/* Tabs */}
              <div className="border-b border-neutral-200">
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                          activeTab === tab.id
                            ? 'border-primary text-primary font-medium'
                            : 'border-transparent text-neutral-600 hover:text-primary'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm">{tab.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Contenido de tabs */}
              <div className="min-h-[400px]">
                {activeTab === 'general' && (
                  <InformacionGeneralSection informacion={informacion} />
                )}
                {activeTab === 'ubicacion' && (
                  <UbicacionSection informacion={informacion} />
                )}
                {activeTab === 'calendario' && (
                  <CalendarioSection informacion={informacion} />
                )}
                {activeTab === 'proceso' && (
                  <ProcesoSection informacion={informacion} />
                )}
                {activeTab === 'seguridad' && (
                  <SeguridadSection informacion={informacion} />
                )}
                {activeTab === 'legal' && (
                  <LegalSection informacion={informacion} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

