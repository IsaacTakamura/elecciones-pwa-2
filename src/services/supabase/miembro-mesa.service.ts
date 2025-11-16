import { getSupabaseClient } from './supabase-singleton'

// Tipos de datos
export interface Votante {
  id: number
  dni: string
  mesa_votacion_id: number | null
}

export interface MiembroMesa {
  miembro_mesa_id: number
  tipo: 'titular' | 'suplente'
  rol: string
  orden: number
  estado: string
  votante_id: number
  mesa_votacion_id: number
}

export interface MesaVotacion {
  mesa_votation_id: number
  numero_mesa: number
  pabellon: string | null
  aula: string | null
  piso: string | null
  local_votacion_id: number
}

export interface LocalVotacion {
  local_votacion_id: number
  nombre: string
  direccion: string
  region: string
  provincia: string
  distrito: string
  latitud: number | null
  longitud: number | null
}

export interface TareaMiembroMesa {
  id: number
  titulo: string
  descripcion: string | null
  categoria: string
}

export interface MiembroTareasEstado {
  id: number
  miembro_mesa_id: number
  tarea_id: number
  estado?: string
  fecha_asignacion?: string
  tarea?: TareaMiembroMesa
}

export interface CalendarioMiembroMesa {
  id: number
  fecha: string
  notas: string | null
  tarea_id: number | null
  tarea?: TareaMiembroMesa
}

export interface InformacionCompletaMiembroMesa {
  miembro: MiembroMesa
  votante: Votante
  mesa: MesaVotacion
  local: LocalVotacion
  tareasAsignadas: Array<MiembroTareasEstado & { tarea: TareaMiembroMesa }>
  calendario?: Array<CalendarioMiembroMesa & { tarea?: TareaMiembroMesa }>
}

/**
 * Valida el formato de DNI peruano (8 dígitos)
 */
export function validarDNI(dni: string): boolean {
  const dniRegex = /^\d{8}$/
  return dniRegex.test(dni.trim())
}

/**
 * Verifica si un DNI existe en la tabla votante
 */
export async function verificarDNIEnVotante(dni: string): Promise<boolean> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  // Validar formato de DNI
  if (!validarDNI(dni)) {
    throw new Error('El DNI debe tener 8 dígitos')
  }

  try {
    const { data, error } = await supabase
      .from('votante')
      .select('id, dni')
      .eq('dni', dni.trim())
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No se encontró el votante
        return false
      }
      throw error
    }

    return !!data
  } catch (error) {
    console.error('Error verificando DNI en votante:', error)
    throw error
  }
}

/**
 * Busca información completa de un miembro de mesa por DNI
 * Primero verifica si el DNI existe en la tabla votante
 */
export async function buscarMiembroMesaPorDNI(
  dni: string
): Promise<InformacionCompletaMiembroMesa | null> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  // Validar formato de DNI
  if (!validarDNI(dni)) {
    throw new Error('El DNI debe tener 8 dígitos')
  }

  try {
    // Primero verificar si el DNI existe en votante
    const existeVotante = await verificarDNIEnVotante(dni)
    if (!existeVotante) {
      // Retornar null para indicar que no es miembro de mesa
      return null
    }

    // Si existe en votante, buscar información completa del miembro de mesa
    const { data, error } = await supabase
      .from('votante')
      .select(`
        id,
        dni,
        mesa_votacion_id,
        miembro_mesa (
          miembro_mesa_id,
          tipo,
          rol,
          orden,
          estado,
          votante_id,
          mesa_votacion_id,
          mesa_votacion (
            mesa_votation_id,
            numero_mesa,
            pabellon,
            aula,
            piso,
            local_votacion_id,
            local_votacion:local_votacion_id (
              local_votacion_id,
              nombre,
              direccion,
              region,
              provincia,
              distrito,
              latitud,
              longitud
            )
          )
        )
      `)
      .eq('dni', dni.trim())
      .single()

    if (error) {
      throw error
    }

    // Verificar si tiene miembro_mesa (puede ser array o objeto según la relación)
    let miembroData = data.miembro_mesa
    
    // Si es array, tomar el primero; si es null/undefined, no es miembro
    if (!miembroData) {
      return null
    }
    
    if (Array.isArray(miembroData)) {
      if (miembroData.length === 0) {
        return null
      }
      miembroData = miembroData[0]
    }

    if (!miembroData || !miembroData.mesa_votacion) {
      return null
    }

    const miembro = miembroData
    const mesa = miembro.mesa_votacion
    
    // Verificar que mesa tenga local_votacion
    // En Supabase, la relación puede venir como objeto o array
    let localData = mesa?.local_votacion
    if (Array.isArray(localData)) {
      localData = localData[0]
    }
    
    if (!mesa || !localData) {
      return null
    }
    
    const local = localData

    // Paso 4: Obtener tareas asignadas específicamente a este miembro
    // Flujo: miembro_mesa → miembro_tareas_estado → tarea_miembro_mesa
    const { data: tareasAsignadasData, error: tareasError } = await supabase
      .from('miembro_tareas_estado')
      .select(`
        id,
        miembro_mesa_id,
        tarea_id,
        estado,
        fecha_asignacion,
        tarea_miembro_mesa:tarea_id (
          tarea_miembro_mesa_id,
          titulo,
          descripcion,
          categoria
        )
      `)
      .eq('miembro_mesa_id', miembro.miembro_mesa_id)

    if (tareasError) {
      console.error('Error obteniendo tareas asignadas:', tareasError)
    }

    // Mapear las tareas asignadas con el formato correcto
    const tareasAsignadas = (tareasAsignadasData || [])
      .filter((item: any) => item.tarea_miembro_mesa) // Solo las que tienen tarea asociada
      .map((item: any) => {
        const tarea = item.tarea_miembro_mesa
        // Puede venir como array o objeto según la relación de Supabase
        const tareaData = Array.isArray(tarea) ? tarea[0] : tarea
        if (!tareaData) return null
        return {
          id: item.id,
          miembro_mesa_id: item.miembro_mesa_id,
          tarea_id: item.tarea_id,
          estado: item.estado,
          fecha_asignacion: item.fecha_asignacion,
          tarea: {
            id: tareaData.tarea_miembro_mesa_id || tareaData.id,
            titulo: tareaData.titulo || '',
            descripcion: tareaData.descripcion || null,
            categoria: tareaData.categoria || '',
          },
        }
      })
      .filter((item: any) => item && item.tarea.titulo) // Solo las que tienen título válido

    // Obtener calendario (opcional, si existe)
    const { data: calendarioData, error: calendarioError } = await supabase
      .from('calendario_miembro_mesa')
      .select(`
        id,
        fecha,
        notas,
        tarea_id,
        tarea_miembro_mesa (
          id,
          titulo,
          descripcion,
          categoria
        )
      `)
      .order('fecha', { ascending: true })

    if (calendarioError) {
      console.error('Error obteniendo calendario:', calendarioError)
    }

    const calendario = (calendarioData || []).map((item) => ({
      id: item.id,
      fecha: item.fecha,
      notas: item.notas,
      tarea_id: item.tarea_id,
      tarea: item.tarea_miembro_mesa || undefined,
    }))

    return {
      miembro: {
        miembro_mesa_id: miembro.miembro_mesa_id,
        tipo: miembro.tipo,
        rol: miembro.rol,
        orden: miembro.orden,
        estado: miembro.estado,
        votante_id: miembro.votante_id,
        mesa_votacion_id: miembro.mesa_votacion_id,
      },
      votante: {
        id: data.id,
        dni: data.dni,
        mesa_votacion_id: data.mesa_votacion_id,
      },
      mesa: {
        mesa_votation_id: mesa.mesa_votation_id,
        numero_mesa: mesa.numero_mesa,
        pabellon: mesa.pabellon,
        aula: mesa.aula,
        piso: mesa.piso,
        local_votacion_id: mesa.local_votacion_id,
      },
      local: {
        local_votacion_id: local.local_votacion_id,
        nombre: local.nombre,
        direccion: local.direccion,
        region: local.region,
        provincia: local.provincia,
        distrito: local.distrito,
        latitud: local.latitud,
        longitud: local.longitud,
      },
      tareasAsignadas,
      calendario,
    }
  } catch (error) {
    console.error('Error buscando miembro de mesa:', error)
    throw error
  }
}

/**
 * Calcula la distancia entre dos puntos geográficos (Haversine)
 */
export function calcularDistancia(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Radio de la Tierra en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Obtiene la ubicación actual del usuario
 */
export async function obtenerUbicacionActual(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
      },
      () => {
        resolve(null)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    )
  })
}

