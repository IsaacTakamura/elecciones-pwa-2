// Offline data manager with localStorage and automatic sync
import { ElectoralEvent, PoliticalParty, Candidate, NewsArticle } from './electoral-data'

const CACHE_KEYS = {
  EVENTS: 'electoral-events-cache',
  PARTIES: 'electoral-parties-cache',
  CANDIDATES: 'electoral-candidates-cache',
  NEWS: 'electoral-news-cache',
  LAST_SYNC: 'electoral-last-sync',
  SYNC_QUEUE: 'electoral-sync-queue',
}

const SYNC_INTERVAL = 5 * 60 * 1000 // 5 minutes

export interface SyncItem {
  id: string
  type: 'event' | 'party' | 'candidate' | 'news'
  action: 'create' | 'update' | 'delete'
  data: any
  timestamp: number
}

class OfflineManager {
  private syncInterval: NodeJS.Timeout | null = null
  private listeners: ((status: boolean) => void)[] = []

  constructor() {
    this.initializeListeners()
    this.startAutoSync()
  }

  private initializeListeners() {
    window.addEventListener('online', () => {
      this.notifyListeners(true)
      this.sync()
    })
    window.addEventListener('offline', () => {
      this.notifyListeners(false)
    })
  }

  subscribe(callback: (isOnline: boolean) => void) {
    this.listeners.push(callback)
    callback(navigator.onLine)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback)
    }
  }

  private notifyListeners(isOnline: boolean) {
    this.listeners.forEach((callback) => callback(isOnline))
  }

  // Cache operations
  cacheData(type: keyof typeof CACHE_KEYS, data: any) {
    try {
      localStorage.setItem(CACHE_KEYS[type], JSON.stringify(data))
      localStorage.setItem(CACHE_KEYS.LAST_SYNC, new Date().toISOString())
    } catch (error) {
      console.error(`[v0] Error caching ${type}:`, error)
    }
  }

  getCachedData<T>(type: keyof typeof CACHE_KEYS): T | null {
    try {
      const data = localStorage.getItem(CACHE_KEYS[type])
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error(`[v0] Error retrieving ${type}:`, error)
      return null
    }
  }

  getLastSyncTime(): Date | null {
    try {
      const time = localStorage.getItem(CACHE_KEYS.LAST_SYNC)
      return time ? new Date(time) : null
    } catch {
      return null
    }
  }

  // Sync queue operations
  addToSyncQueue(item: SyncItem) {
    try {
      const queue = this.getSyncQueue()
      queue.push(item)
      localStorage.setItem(CACHE_KEYS.SYNC_QUEUE, JSON.stringify(queue))
    } catch (error) {
      console.error('[v0] Error adding to sync queue:', error)
    }
  }

  private getSyncQueue(): SyncItem[] {
    try {
      const queue = localStorage.getItem(CACHE_KEYS.SYNC_QUEUE)
      return queue ? JSON.parse(queue) : []
    } catch {
      return []
    }
  }

  private clearSyncQueue() {
    try {
      localStorage.removeItem(CACHE_KEYS.SYNC_QUEUE)
    } catch (error) {
      console.error('[v0] Error clearing sync queue:', error)
    }
  }

  // Auto sync
  private startAutoSync() {
    this.syncInterval = setInterval(() => {
      if (navigator.onLine) {
        this.sync()
      }
    }, SYNC_INTERVAL)
  }

  stopAutoSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }
  }

  private async sync() {
    if (!navigator.onLine) return

    const queue = this.getSyncQueue()
    if (queue.length === 0) return

    console.log('[v0] Starting sync with', queue.length, 'items')

    // Simulate API sync - replace with actual API calls
    for (const item of queue) {
      try {
        // In production, this would be an actual API call
        console.log('[v0] Syncing item:', item.id)
        // await fetch('/api/sync', { method: 'POST', body: JSON.stringify(item) })
      } catch (error) {
        console.error('[v0] Sync error for item:', item.id, error)
        break
      }
    }

    this.clearSyncQueue()
    console.log('[v0] Sync completed')
  }

  // Check if app is online
  isOnline(): boolean {
    return navigator.onLine
  }

  forceSync() {
    if (navigator.onLine) {
      this.sync()
    }
  }
}

export const offlineManager = new OfflineManager()