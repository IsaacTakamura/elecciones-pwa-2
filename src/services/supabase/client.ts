/**
 * Cliente de Supabase usando Singleton Pattern
 * Garantiza una única instancia y manejo centralizado
 */
import { getSupabaseClient } from './supabase-singleton'

// Exportar el cliente usando el Singleton
export const supabase = getSupabaseClient()

// Re-exportar para compatibilidad con código existente
export { getSupabaseClient } from './supabase-singleton'
export { queryManager } from './query-manager'


