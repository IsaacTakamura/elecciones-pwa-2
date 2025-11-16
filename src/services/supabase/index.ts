// Export all services
export * from './candidates.service'
export * from './parties.service'
export * from './calendar.service'
export * from './news.service'
export * from './comparison.service'
export * from './guide.service'
export { supabase, getSupabaseClient, queryManager } from './client'
export { executeQuery, invalidateQuery, clearAllCache, getQueryStats } from './query-helper'
export { supabaseSingleton } from './supabase-singleton'


