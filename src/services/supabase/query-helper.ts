/**
 * Helper para ejecutar queries de Supabase con caché y deduplicación
 * Combina el Singleton de Supabase con el Query Manager
 */
import { getSupabaseClient } from './supabase-singleton'
import { queryManager } from './query-manager'

type QueryFunction<T> = (client: ReturnType<typeof getSupabaseClient>) => Promise<T>

/**
 * Ejecuta una query de Supabase con caché y deduplicación automática
 * 
 * @param key - Clave única para la query (usado para caché y deduplicación)
 * @param queryFn - Función que ejecuta la query usando el cliente de Supabase
 * @param ttl - Tiempo de vida del caché en milisegundos (default: 5 minutos)
 * @returns Promise con el resultado de la query
 * 
 * @example
 * ```ts
 * const candidates = await executeQuery(
 *   'candidates:all',
 *   async (client) => {
 *     const { data } = await client.from('candidato').select('*')
 *     return data
 *   },
 *   5 * 60 * 1000 // 5 minutos
 * )
 * ```
 */
export async function executeQuery<T>(
  key: string,
  queryFn: QueryFunction<T>,
  ttl: number = 5 * 60 * 1000
): Promise<T> {
  const client = getSupabaseClient()
  
  if (!client) {
    throw new Error('Supabase client not available')
  }

  return queryManager.execute(
    key,
    () => queryFn(client),
    ttl
  )
}

/**
 * Invalida el caché de una query específica
 */
export function invalidateQuery(key: string): void {
  queryManager.invalidate(key)
}

/**
 * Limpia todo el caché
 */
export function clearAllCache(): void {
  queryManager.clearCache()
}

/**
 * Obtiene estadísticas del query manager (útil para debugging)
 */
export function getQueryStats() {
  return queryManager.getStats()
}

