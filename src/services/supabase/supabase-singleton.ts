/**
 * Singleton para el cliente de Supabase
 * Garantiza una única instancia y manejo centralizado de sesiones
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js'

class SupabaseSingleton {
  private static instance: SupabaseSingleton | null = null
  private client: SupabaseClient | null = null
  private sessionChecked: boolean = false

  private constructor() {
    this.initializeClient()
  }

  /**
   * Obtiene la instancia única del Singleton
   */
  public static getInstance(): SupabaseSingleton {
    if (!SupabaseSingleton.instance) {
      SupabaseSingleton.instance = new SupabaseSingleton()
    }
    return SupabaseSingleton.instance
  }

  /**
   * Inicializa el cliente de Supabase una sola vez
   */
  private initializeClient(): void {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn('Supabase credentials not found. Using mock data fallback.')
      return
    }

    // Crear cliente con configuración optimizada
    this.client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true, // Persiste la sesión en localStorage
        autoRefreshToken: true, // Refresca tokens automáticamente
        detectSessionInUrl: true, // Detecta sesión en URL (para OAuth)
      },
      global: {
        headers: {
          'x-client-info': 'elecciones-pwa',
        },
      },
    })
  }

  /**
   * Obtiene el cliente de Supabase (solo una instancia)
   */
  public getClient(): SupabaseClient | null {
    return this.client
  }

  /**
   * Verifica y obtiene la sesión actual (solo una vez por inicialización)
   */
  public async getSession() {
    if (!this.client) return null
    
    try {
      const { data: { session } } = await this.client.auth.getSession()
      return session
    } catch (error) {
      console.error('Error getting session:', error)
      return null
    }
  }

  /**
   * Limpia la instancia (útil para testing o reset)
   */
  public static reset(): void {
    SupabaseSingleton.instance = null
  }
}

// Exportar instancia única y función helper
export const supabaseSingleton = SupabaseSingleton.getInstance()
export const getSupabaseClient = () => supabaseSingleton.getClient()

