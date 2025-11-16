import { getSupabaseClient } from './supabase-singleton'

export interface UsuarioJugador {
  id: number
  dni: string
  nombre_jugador: string
  verificador_hash: string
  puntos_totales: number
  created_at: string
}

export interface LogPuntos {
  id: number
  usuario_jugador_id: number
  puntos_ganados: number
  motivo_codigo: string
  created_at: string
}

export interface LogMedallas {
  id: number
  usuario_jugador_id: number
  medalla_codigo: string
  created_at: string
}

/**
 * Busca un usuario jugador por DNI
 */
export async function buscarUsuarioPorDNI(dni: string): Promise<UsuarioJugador | null> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('usuario_jugador')
      .select('*')
      .eq('dni', dni)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No se encontró el usuario
        return null
      }
      throw error
    }

    return data as UsuarioJugador
  } catch (error) {
    console.error('Error buscando usuario por DNI:', error)
    throw error
  }
}

/**
 * Valida un usuario con DNI y código verificador
 */
export async function validarUsuario(dni: string, verificadorHash: string): Promise<UsuarioJugador | null> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('usuario_jugador')
      .select('*')
      .eq('dni', dni)
      .eq('verificador_hash', verificadorHash)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null
      }
      throw error
    }

    return data as UsuarioJugador
  } catch (error) {
    console.error('Error validando usuario:', error)
    throw error
  }
}

/**
 * Crea un nuevo usuario jugador
 */
export async function crearUsuarioJugador(
  dni: string,
  nombreJugador: string,
  verificadorHash: string
): Promise<UsuarioJugador> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    // Verificar si el usuario ya existe en usuario_jugador
    const usuarioExistente = await buscarUsuarioPorDNI(dni)
    if (usuarioExistente) {
      throw new Error('Este DNI ya está registrado. Por favor, inicia sesión con tu código verificador.')
    }

    const { data, error } = await supabase
      .from('usuario_jugador')
      .insert({
        dni,
        nombre_jugador: nombreJugador,
        verificador_hash: verificadorHash,
        puntos_totales: 0,
      })
      .select()
      .single()

    if (error) {
      // Manejar error 409 (Conflict) - DNI duplicado
      if (error.code === '23505' || error.message?.includes('duplicate') || error.message?.includes('unique')) {
        throw new Error('Este DNI ya está registrado. Por favor, inicia sesión con tu código verificador.')
      }
      // Manejar otros errores de Supabase
      if (error.code === 'PGRST301' || error.status === 409) {
        throw new Error('Este DNI ya está registrado. Por favor, inicia sesión con tu código verificador.')
      }
      throw error
    }

    return data as UsuarioJugador
  } catch (error) {
    console.error('Error creando usuario jugador:', error)
    // Si ya es un Error con mensaje personalizado, relanzarlo
    if (error instanceof Error && error.message.includes('ya está registrado')) {
      throw error
    }
    // Para otros errores, lanzar un mensaje genérico
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Error al registrar usuario. Por favor, intenta nuevamente.')
  }
}

/**
 * Obtiene los puntos totales de un usuario
 */
export async function obtenerPuntosTotales(usuarioJugadorId: number): Promise<number> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('usuario_jugador')
      .select('puntos_totales')
      .eq('id', usuarioJugadorId)
      .single()

    if (error) {
      throw error
    }

    return data.puntos_totales || 0
  } catch (error) {
    console.error('Error obteniendo puntos totales:', error)
    throw error
  }
}

/**
 * Registra puntos ganados por un usuario
 */
export async function registrarPuntos(
  usuarioJugadorId: number,
  puntosGanados: number,
  motivoCodigo: string
): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    // Verificar nuevamente antes de insertar (para evitar race conditions)
    const yaGano = await yaGanoPuntosPorMotivo(usuarioJugadorId, motivoCodigo)
    if (yaGano) {
      // Ya tiene puntos por este motivo, no hacer nada
      return
    }

    // Insertar en log_puntos
    const { error: logError } = await supabase
      .from('log_puntos')
      .insert({
        usuario_jugador_id: usuarioJugadorId,
        puntos_ganados: puntosGanados,
        motivo_codigo: motivoCodigo,
      })

    if (logError) {
      // Si es un error 409 (Conflict), probablemente ya existe el registro
      // Verificar nuevamente y si existe, no hacer nada
      if (logError.code === '23505' || logError.status === 409 || logError.message?.includes('duplicate') || logError.message?.includes('unique')) {
        const yaExiste = await yaGanoPuntosPorMotivo(usuarioJugadorId, motivoCodigo)
        if (yaExiste) {
          // Ya existe, no hacer nada
          return
        }
      }
      throw logError
    }

    // Actualizar puntos totales en usuario_jugador
    const { data: usuarioData } = await supabase
      .from('usuario_jugador')
      .select('puntos_totales')
      .eq('id', usuarioJugadorId)
      .single()

    if (usuarioData) {
      const nuevosPuntos = (usuarioData.puntos_totales || 0) + puntosGanados
      const { error: updateError } = await supabase
        .from('usuario_jugador')
        .update({ puntos_totales: nuevosPuntos })
        .eq('id', usuarioJugadorId)

      if (updateError) {
        throw updateError
      }
    }
  } catch (error) {
    console.error('Error registrando puntos:', error)
    throw error
  }
}

/**
 * Obtiene el historial de puntos de un usuario
 */
export async function obtenerHistorialPuntos(usuarioJugadorId: number): Promise<LogPuntos[]> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('log_puntos')
      .select('*')
      .eq('usuario_jugador_id', usuarioJugadorId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      throw error
    }

    return (data || []) as LogPuntos[]
  } catch (error) {
    console.error('Error obteniendo historial de puntos:', error)
    throw error
  }
}

/**
 * Registra una medalla obtenida por un usuario
 */
export async function registrarMedalla(
  usuarioJugadorId: number,
  medallaCodigo: string
): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    // Verificar si ya tiene la medalla
    const { data: existing } = await supabase
      .from('log_medallas')
      .select('id')
      .eq('usuario_jugador_id', usuarioJugadorId)
      .eq('medalla_codigo', medallaCodigo)
      .single()

    if (existing) {
      // Ya tiene la medalla, no hacer nada
      return
    }

    // Insertar medalla
    const { error } = await supabase
      .from('log_medallas')
      .insert({
        usuario_jugador_id: usuarioJugadorId,
        medalla_codigo: medallaCodigo,
      })

    if (error) {
      throw error
    }
  } catch (error) {
    console.error('Error registrando medalla:', error)
    throw error
  }
}

/**
 * Obtiene las medallas de un usuario
 */
export async function obtenerMedallas(usuarioJugadorId: number): Promise<LogMedallas[]> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('log_medallas')
      .select('*')
      .eq('usuario_jugador_id', usuarioJugadorId)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return (data || []) as LogMedallas[]
  } catch (error) {
    console.error('Error obteniendo medallas:', error)
    throw error
  }
}

/**
 * Verifica si un usuario ya ganó puntos por un motivo_codigo específico
 */
export async function yaGanoPuntosPorMotivo(
  usuarioJugadorId: number,
  motivoCodigo: string
): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('log_puntos')
      .select('id')
      .eq('usuario_jugador_id', usuarioJugadorId)
      .eq('motivo_codigo', motivoCodigo)
      .limit(1)

    if (error) {
      // Si el error es "no encontrado", retornar false
      if (error.code === 'PGRST116') {
        return false
      }
      throw error
    }

    return (data || []).length > 0
  } catch (error) {
    console.error('Error verificando puntos por motivo:', error)
    // En caso de error, asumir que no tiene puntos para evitar bloquear el flujo
    return false
  }
}

