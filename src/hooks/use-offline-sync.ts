'use client'

import { useEffect, useState, useCallback } from 'react'
import { offlineManager, type SyncItem } from './../libs/index/offline-manager'

interface UseOfflineSyncResult {
  isOnline: boolean
  lastSync: Date | null
  isSyncing: boolean
  syncNow: () => Promise<void>
}

export function useOfflineSync(): UseOfflineSyncResult {
  const [isOnline, setIsOnline] = useState(true)
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine)
    setLastSync(offlineManager.getLastSyncTime())

    // Subscribe to online/offline changes
    const unsubscribe = offlineManager.subscribe((online) => {
      setIsOnline(online)
      if (online) {
        // Update last sync time when going online
        setLastSync(offlineManager.getLastSyncTime())
      }
    })

    return unsubscribe
  }, [])

  const syncNow = useCallback(async () => {
    setIsSyncing(true)
    try {
      offlineManager.forceSync()
      setLastSync(offlineManager.getLastSyncTime())
    } finally {
      setIsSyncing(false)
    }
  }, [])

  return {
    isOnline,
    lastSync,
    isSyncing,
    syncNow,
  }
}
