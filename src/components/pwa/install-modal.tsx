'use client'

import { useState } from 'react'
import { X, Smartphone, Monitor, Download, CheckCircle, AlertCircle } from 'lucide-react'
import { usePWAInstall } from '../../hooks/usePWAInstall'

interface InstallModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function InstallModal({ isOpen, onClose }: InstallModalProps) {
  const { isInstallable, isInstalled, install, isMobile, isDesktop } = usePWAInstall()
  const [isInstalling, setIsInstalling] = useState(false)
  const [installSuccess, setInstallSuccess] = useState(false)
  const [installError, setInstallError] = useState(false)

  if (!isOpen) return null

  const handleInstall = async (type: 'mobile' | 'desktop') => {
    console.log('[InstallModal] Install clicked', { type, isInstallable, isInstalled })
    
    if (isInstalled) {
      console.log('[InstallModal] Already installed')
      return
    }

    if (!isInstallable) {
      console.log('[InstallModal] Not installable automatically, showing instructions')
      // No retornar, dejar que se muestren las instrucciones
      return
    }

    setIsInstalling(true)
    setInstallError(false)
    setInstallSuccess(false)

    try {
      const success = await install()
      if (success) {
        setInstallSuccess(true)
        setTimeout(() => {
          onClose()
          setInstallSuccess(false)
        }, 2000)
      } else {
        setInstallError(true)
      }
    } catch (error) {
      console.error('Error installing:', error)
      setInstallError(true)
    } finally {
      setIsInstalling(false)
    }
  }

  const getInstallInstructions = () => {
    if (isMobile) {
      return {
        title: 'Instalar en Móvil',
        description: 'Sigue estos pasos para instalar la aplicación en tu dispositivo móvil:',
        steps: [
          'Toca el menú del navegador (⋮ o ☰)',
          'Selecciona "Agregar a pantalla de inicio" o "Instalar aplicación"',
          'Confirma la instalación',
        ],
      }
    } else {
      return {
        title: 'Instalar en Escritorio',
        description: 'Sigue estos pasos para instalar la aplicación en tu computadora:',
        steps: [
          'Busca el ícono de instalación en la barra de direcciones',
          'Haz clic en "Instalar" cuando aparezca el aviso',
          'Confirma la instalación',
        ],
      }
    }
  }

  const instructions = getInstallInstructions()

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl neomorph-shadow max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
              Descargar Aplicación
            </h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {isInstalled ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2" style={{ color: '#15376a' }}>
                  ¡Aplicación Instalada!
                </h3>
                <p className="text-sm text-neutral-600">
                  La aplicación ya está instalada en tu dispositivo.
                </p>
              </div>
            ) : installSuccess ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2" style={{ color: '#15376a' }}>
                  ¡Instalación Exitosa!
                </h3>
                <p className="text-sm text-neutral-600">
                  La aplicación se está instalando. Se abrirá automáticamente cuando termine.
                </p>
              </div>
            ) : installError ? (
              <div className="text-center py-8">
                <AlertCircle className="w-16 h-16 mx-auto text-orange-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2" style={{ color: '#15376a' }}>
                  Instalación Cancelada
                </h3>
                <p className="text-sm text-neutral-600 mb-4">
                  La instalación fue cancelada. Puedes intentar nuevamente o seguir las instrucciones manuales.
                </p>
                <button
                  onClick={() => {
                    setInstallError(false)
                    handleInstall(isMobile ? 'mobile' : 'desktop')
                  }}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Intentar Nuevamente
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm text-neutral-600 mb-6 text-center">
                  {isInstallable 
                    ? 'Elige cómo quieres instalar la aplicación:'
                    : 'Instalación manual requerida'}
                </p>

                {/* Install Options - Siempre mostrar */}
                <div className="grid grid-cols-1 gap-4">
                  {/* Mobile Option */}
                  <button
                    onClick={() => handleInstall('mobile')}
                    disabled={isInstalling}
                    className="p-6 border-2 border-neutral-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group relative"
                  >
                    {/* Badge "Recomendado" */}
                    {isMobile && (
                      <div className="absolute -top-3 -right-3">
                        <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-bold rounded-full border border-primary/40">
                          ⭐ Recomendado
                        </span>
                      </div>
                    )}
                    <div className="flex items-start gap-4">
                      <div className="p-4 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors shrink-0">
                        <Smartphone className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg" style={{ color: '#15376a' }}>
                          Aplicación Móvil
                        </h3>
                        {isInstallable && (
                          <div className="mt-2">
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                              Instalación automática
                            </span>
                          </div>
                        )}
                        <p className="text-sm text-neutral-600 mt-2">
                          {isInstallable 
                            ? 'Instala en tu dispositivo móvil para acceso rápido y uso offline'
                            : 'Sigue las instrucciones manuales para instalar en móvil'}
                        </p>
                      </div>
                      <Download className="w-5 h-5 text-neutral-400 group-hover:text-primary transition-colors shrink-0 mt-1" />
                    </div>
                  </button>

                  {/* Desktop Option */}
                  <button
                    onClick={() => handleInstall('desktop')}
                    disabled={isInstalling}
                    className="p-6 border-2 border-neutral-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group relative"
                  >
                    {/* Badge "Recomendado" */}
                    {isDesktop && (
                      <div className="absolute -top-3 -right-3">
                        <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-bold rounded-full border border-primary/40">
                          ⭐ Recomendado
                        </span>
                      </div>
                    )}
                    <div className="flex items-start gap-4">
                      <div className="p-4 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors shrink-0">
                        <Monitor className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg" style={{ color: '#15376a' }}>
                          Aplicación de Escritorio
                        </h3>
                        {isInstallable && (
                          <div className="mt-2">
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                              Instalación automática
                            </span>
                          </div>
                        )}
                        <p className="text-sm text-neutral-600 mt-2">
                          {isInstallable 
                            ? 'Instala en tu computadora como aplicación nativa independiente'
                            : 'Sigue las instrucciones manuales para instalar en escritorio'}
                        </p>
                      </div>
                      <Download className="w-5 h-5 text-neutral-400 group-hover:text-primary transition-colors shrink-0 mt-1" />
                    </div>
                  </button>
                </div>

                {isInstalling && (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-neutral-200 border-t-primary mx-auto"></div>
                    <p className="text-sm text-neutral-500 mt-2">Instalando aplicación...</p>
                  </div>
                )}

                {!isInstallable && (
                  <>
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg space-y-2">
                      <p className="text-xs text-yellow-700 font-semibold">
                        ⚠️ Instalación automática no disponible
                      </p>
                      <div className="text-xs text-yellow-700 space-y-1">
                        <p><strong>Posibles causas:</strong></p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                          <li>La app ya está instalada</li>
                          <li>No estás en HTTPS o localhost</li>
                          <li>El Service Worker no está registrado</li>
                          <li>El manifest no es válido</li>
                          <li>Tu navegador no soporta PWA</li>
                        </ul>
                        <p className="mt-2">
                          <strong>💡 Solución:</strong> Abre la consola (F12) y busca los logs que empiezan con <code className="bg-yellow-100 px-1 rounded">[PWA]</code> para ver detalles.
                        </p>
                      </div>
                    </div>

                    {/* Instructions */}
                    <div className="mt-4 space-y-3">
                      <h4 className="text-sm font-semibold" style={{ color: '#15376a' }}>
                        {instructions.title}
                      </h4>
                      <p className="text-xs text-neutral-600 mb-3">
                        {instructions.description}
                      </p>
                      {instructions.steps.map((step, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-neutral-50 rounded-lg">
                          <div className="shrink-0 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </div>
                          <p className="text-sm text-neutral-700 flex-1">{step}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700">
                    💡 <strong>Tip:</strong> La misma aplicación funciona tanto en móvil como en escritorio. Elige la opción según el dispositivo donde quieras instalarla.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          {!isInstalled && !installSuccess && (
            <div className="p-6 border-t border-neutral-200">
              <button
                onClick={onClose}
                className="w-full px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors font-medium"
              >
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

