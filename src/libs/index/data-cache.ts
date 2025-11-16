'use client'

import { 
  electoralCalendar, 
  politicalParties, 
  presidentialCandidates, 
  candidates, 
  newsArticles 
} from './electoral-data'
import { offlineManager } from './offline-manager'
const CACHE_DURATION = 1 * 60 * 60 * 1000 // 1 hour

export class DataCache {
  static initializeCache() {
    // Cache all data on initialization
    if (navigator.onLine) {
      this.cacheAllData()
    } else {
      // If offline, try to load from cache
      this.loadFromCache()
    }
  }

  static cacheAllData() {
    offlineManager.cacheData('EVENTS', electoralCalendar)
    offlineManager.cacheData('PARTIES', politicalParties)
    offlineManager.cacheData('CANDIDATES', candidates)
    offlineManager.cacheData('NEWS', newsArticles)
    console.log('[v0] All data cached successfully')
  }

  static loadFromCache() {
    const cachedEvents = offlineManager.getCachedData('EVENTS') as typeof electoralCalendar | null
    const cachedParties = offlineManager.getCachedData('PARTIES') as typeof politicalParties | null
    const cachedCandidates = offlineManager.getCachedData('CANDIDATES') as typeof candidates | null
    const cachedNews = offlineManager.getCachedData('NEWS') as typeof newsArticles | null

    console.log('[v0] Loaded from cache:', {
      events: cachedEvents?.length,
      parties: cachedParties?.length,
      candidates: cachedCandidates?.length,
      news: cachedNews?.length,
    })

    return {
      events: cachedEvents || electoralCalendar,
      parties: cachedParties || politicalParties,
      candidates: cachedCandidates || candidates,
      news: cachedNews || newsArticles,
    }
  }

  static getElectoralData() {
    if (navigator.onLine) {
      this.cacheAllData()
      return {
        events: electoralCalendar,
        parties: politicalParties,
        candidates: candidates,
        news: newsArticles,
      }
    } else {
      return this.loadFromCache()
    }
  }
}

