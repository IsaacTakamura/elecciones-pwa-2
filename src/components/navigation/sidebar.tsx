'use client'

import { useState } from 'react'
import { X, BookOpen, Home, Users, Info, HelpCircle, Calendar, Building2, Newspaper, Scale, Download, Trophy, FileCheck } from 'lucide-react'
import InstallModal from '../pwa/install-modal'
import PointsModal from '../points/PointsModal'
import MiembroMesaModal from '../miembro-mesa/MiembroMesaModal'
import { useOfflineSync } from '../../hooks/use-offline-sync'
import logoImg from '../../assets/LogoImg.png'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  onTutorialClick: () => void
  onNavigate?: (page: string) => void
}

export default function Sidebar({ isOpen, onClose, onTutorialClick, onNavigate }: SidebarProps) {
  const [showInstallModal, setShowInstallModal] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [showMiembroMesaModal, setShowMiembroMesaModal] = useState(false)
  const { isOnline } = useOfflineSync()

  const menuItems = [
    { label: 'Inicio', icon: Home, page: 'home' },
    { label: 'Calendario Electoral', icon: Calendar, page: 'calendar' },
    { label: 'Agrupaciones Políticas', icon: Building2, page: 'parties' },
    { label: 'Candidatos', icon: Users, page: 'candidates' },
    { label: 'Noticias', icon: Newspaper, page: 'news' },
    { label: 'Comparar Propuestas', icon: Scale, page: 'comparison' },
    { label: 'Información', icon: BookOpen, page: 'info' },
    { label: 'Miembro de Mesa', icon: FileCheck, page: 'miembro-mesa', action: 'mesa' },
    { label: 'Sistema de Puntos', icon: Trophy, page: 'points', action: 'points' },
  ]

  const handleMenuClick = (page: string, action?: string) => {
    if (action === 'mesa') {
      if (isOnline) {
        setShowMiembroMesaModal(true)
      }
    } else if (action === 'points') {
      if (isOnline) {
        setShowPointsModal(true)
      }
    } else {
      if (onNavigate) {
        onNavigate(page)
      }
    }
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white border-r border-neutral-200 z-40 transform transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #bf0909 0%, #d0d0d0 100%)' }}>
                <img 
                  src={logoImg} 
                  alt="TuVotoManda Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="font-bold text-lg" style={{ color: '#15376a' }}>TuVotoManda</h2>
                <p className="text-xs text-neutral-500">Elecciones 2026</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 hover:bg-neutral-100 rounded-lg transition-colors"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const isSpecialItem = item.action === 'mesa' || item.action === 'points'
              const isDisabled = isSpecialItem && !isOnline
              
              return (
                <button
                  key={item.label}
                  onClick={() => handleMenuClick(item.page, item.action)}
                  disabled={isDisabled}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-neutral-100 transition-colors group neomorph-button ${
                    isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  title={isDisabled ? 'Requiere conexión a internet' : ''}
                >
                  <item.icon className="w-5 h-5 text-secondary group-hover:text-primary transition-colors" />
                  <span className="text-secondary group-hover:text-primary transition-colors font-medium text-sm">
                    {item.label}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-3 sm:p-4 border-t border-neutral-200 space-y-2">
            <button
              onClick={() => {
                setShowInstallModal(true)
              }}
              className="w-full flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-2 sm:px-4 py-2 sm:py-3 rounded-lg text-white font-medium text-sm sm:text-base hover:shadow-md transition-shadow neomorph-button mb-2"
              style={{ background: 'linear-gradient(135deg, #15376a 0%, #2d5a8c 100%)' }}
              title="Descargar Aplicación"
            >
              <Download className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline">Descargar Aplicación</span>
              <span className="sm:hidden">Descargar</span>
            </button>
            <button
              onClick={() => {
                onTutorialClick()
                onClose()
              }}
              className="w-full flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-2 sm:px-4 py-2 sm:py-3 rounded-lg text-white font-medium text-sm sm:text-base hover:shadow-md transition-shadow neomorph-button"
              style={{ background: 'linear-gradient(to right, #bf0909 0%, #d0d0d0 100%)' }}
              title="Ver Tutorial"
            >
              <HelpCircle className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline">Ver Tutorial</span>
              <span className="sm:hidden">Tutorial</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Install Modal */}
      <InstallModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      {/* Points Modal */}
      <PointsModal
        isOpen={showPointsModal}
        onClose={() => setShowPointsModal(false)}
        onMinimize={() => setShowPointsModal(false)}
      />

      {/* Miembro de Mesa Modal */}
      <MiembroMesaModal
        isOpen={showMiembroMesaModal}
        onClose={() => setShowMiembroMesaModal(false)}
        onMinimize={() => setShowMiembroMesaModal(false)}
      />
    </>
  )
}