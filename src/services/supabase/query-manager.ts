/**
 * Query Manager con deduplicación de requests
 * Evita múltiples llamadas simultáneas a la misma query
 */
type QueryKey = string
type QueryFunction<T> = () => Promise<T>

interface PendingQuery<T> {
  promise: Promise<T>
  timestamp: number
}

class QueryManager {
  private static instance: QueryManager | null = null
  private pendingQueries: Map<QueryKey, PendingQuery<any>> = new Map()
  private cache: Map<QueryKey, { data: any; timestamp: number; ttl: number }> = new Map()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutos por defecto

  private constructor() {}

  public static getInstance(): QueryManager {
    if (!QueryManager.instance) {
      QueryManager.instance = new QueryManager()
    }
    return QueryManager.instance
  }

  /**
   * Ejecuta una query con deduplicación
   * Si la misma query está en progreso, devuelve la promesa existente
   * Si está en caché y no expiró, devuelve el resultado cacheado
   */
  public async execute<T>(
    key: QueryKey,
    queryFn: QueryFunction<T>,
    ttl: number = this.DEFAULT_TTL
  ): Promise<T> {
    // 1. Verificar caché primero
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data as T
    }

    // 2. Verificar si ya hay una query en progreso
    const pending = this.pendingQueries.get(key)
    if (pending) {
      // Si la query está en progreso y es reciente (< 30 segundos), reutilizar
      if (Date.now() - pending.timestamp < 30000) {
        return pending.promise as Promise<T>
      }
      // Si es muy antigua, limpiar y continuar
      this.pendingQueries.delete(key)
    }

    // 3. Crear nueva query
    const promise = queryFn()
      .then((data) => {
        // Guardar en caché
        this.cache.set(key, {
          data,
          timestamp: Date.now(),
          ttl,
        })
        // Limpiar de pendientes
        this.pendingQueries.delete(key)
        return data
      })
      .catch((error) => {
        // Limpiar de pendientes en caso de error
        this.pendingQueries.delete(key)
        throw error
      })

    // 4. Registrar como pendiente
    this.pendingQueries.set(key, {
      promise,
      timestamp: Date.now(),
    })

    return promise
  }

  /**
   * Invalida el caché de una query específica
   */
  public invalidate(key: QueryKey): void {
    this.cache.delete(key)
    this.pendingQueries.delete(key)
  }

  /**
   * Limpia todo el caché
   */
  public clearCache(): void {
    this.cache.clear()
  }

  /**
   * Limpia queries pendientes antiguas (> 1 minuto)
   */
  public cleanup(): void {
    const now = Date.now()
    for (const [key, pending] of this.pendingQueries.entries()) {
      if (now - pending.timestamp > 60000) {
        this.pendingQueries.delete(key)
      }
    }

    // Limpiar caché expirado
    for (const [key, cached] of this.cache.entries()) {
      if (now - cached.timestamp >= cached.ttl) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Obtiene estadísticas del manager (útil para debugging)
   */
  public getStats() {
    return {
      pendingQueries: this.pendingQueries.size,
      cachedQueries: this.cache.size,
    }
  }
}

// Exportar instancia única
export const queryManager = QueryManager.getInstance()

// Ejecutar limpieza cada 5 minutos
if (typeof window !== 'undefined') {
  setInterval(() => {
    queryManager.cleanup()
  }, 5 * 60 * 1000)
}

