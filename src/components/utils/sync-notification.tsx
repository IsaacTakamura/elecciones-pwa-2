// Real-time sync status notification with improved animation
'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'
import { useOfflineSync } from '../../hooks/use-offline-sync'

export default function SyncNotification() {
  const { isOnline, isSyncing, lastSync } = useOfflineSync()
  const [showNotification, setShowNotification] = useState(false)
  const [notificationType, setNotificationType] = useState<'syncing' | 'success' | 'offline'>('syncing')

  useEffect(() => {
    if (isSyncing) {
      setShowNotification(true)
      setNotificationType('syncing')
    }
  }, [isSyncing])

  useEffect(() => {
    if (!isSyncing && isOnline && lastSync) {
      setShowNotification(true)
      setNotificationType('success')
      const timer = setTimeout(() => setShowNotification(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [isSyncing, isOnline, lastSync])

  if (!showNotification) return null

  return (
    <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top fade-in">
      {notificationType === 'syncing' && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-5 flex items-center gap-4 shadow-lg min-w-80 backdrop-blur-sm bg-opacity-95">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin flex-shrink-0" />
          <div>
            <p className="font-bold text-blue-900 text-base">Estás sincronizado actualmente</p>
            <p className="text-sm text-blue-700 mt-1">Actualizando información electoral...</p>
          </div>
        </div>
      )}

      {notificationType === 'success' && (
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-5 flex items-center gap-4 shadow-lg min-w-80 animate-pulse backdrop-blur-sm bg-opacity-95">
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
          <div>
            <p className="font-bold text-green-900 text-base">Sincronización completada</p>
            <p className="text-sm text-green-700 mt-1">Todos los datos están actualizados</p>
          </div>
        </div>
      )}

      {notificationType === 'offline' && (
        <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-5 flex items-center gap-4 shadow-lg min-w-80 backdrop-blur-sm bg-opacity-95">
          <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0" />
          <div>
            <p className="font-bold text-orange-900 text-base">Modo offline</p>
            <p className="text-sm text-orange-700 mt-1">Los cambios se sincronizarán cuando vuelvas a conectarte</p>
          </div>
        </div>
      )}
    </div>
  )
}