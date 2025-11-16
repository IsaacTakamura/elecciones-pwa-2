'use client'

import { useState } from 'react'
import { Search, Menu, Star } from 'lucide-react'
import { useOfflineSync } from '../../hooks/use-offline-sync'
import { usePoints } from '../../hooks/usePoints'
import SearchOverlay from '../search/search-overlay'
import logoImg from '../../assets/LogoImg.png'

interface NavbarProps {
  onMenuClick: () => void
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const [showSearch, setShowSearch] = useState(false)
  const { isOnline } = useOfflineSync()
  const { usuario, medallas } = usePoints()

  return (
    <>
      <nav className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          {/* Left: Menu + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuClick}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors neomorph-button"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5 text-secondary" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <h2 className="font-light text-lg hidden sm:block italic" style={{ color: '#15376a' }}>
                ¡Sumate al cambio...!
              </h2>
            </div>
          </div>

          {/* Center: Search */}
          <div className="flex-1 max-w-xs mx-4 hidden sm:flex">
            <button
              onClick={() => setShowSearch(true)}
              className="w-full px-4 py-2 rounded-lg bg-neutral-100 text-neutral-500 text-sm flex items-center gap-2 hover:bg-neutral-200 transition-colors neomorph-input"
            >
              <Search className="w-4 h-4" />
              <span>Buscar candidatos...</span>
            </button>
          </div>

          {/* Right: User Info + Status */}
          <div className="flex items-center gap-3">
            {/* User Info - Solo si está logueado */}
            {usuario && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 relative group">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                    style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}
                  >
                    {usuario.nombre_jugador.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold cursor-pointer" style={{ color: '#15376a' }}>
                      {usuario.nombre_jugador}
                    </span>
                    {medallas.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        <span className="text-xs text-neutral-600">{medallas.length}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Tooltip con medallas */}
                {medallas.length > 0 && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-neutral-200 rounded-lg shadow-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="text-xs font-semibold mb-2" style={{ color: '#15376a' }}>
                      Medallas Obtenidas
                    </div>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {medallas.map((medalla, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 px-2 py-1.5 bg-yellow-50 border border-yellow-200 rounded"
                        >
                          <Star className="w-3 h-3 text-yellow-500 shrink-0" />
                          <span className="text-xs text-yellow-800">{medalla}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={() => setShowSearch(true)}
              className="sm:hidden p-2 hover:bg-neutral-100 rounded-lg transition-colors neomorph-button"
              aria-label="Buscar"
            >
              <Search className="w-5 h-5 text-secondary" />
            </button>
            <div
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium ${
                isOnline
                  ? 'bg-green-50 text-green-700'
                  : 'bg-orange-50 text-orange-700 animate-pulse'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-orange-500'}`} />
              <span className="hidden sm:inline">{isOnline ? 'En línea' : 'Offline'}</span>
            </div>
          </div>
        </div>
      </nav>
      <SearchOverlay isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </>
  )
}