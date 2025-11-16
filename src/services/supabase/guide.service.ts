import { supabase } from './client'

export interface InstruccionElector {
  id: string
  titulo: string
  descripcion: string
  categoria: string
  contenido: string
  mediaUrl?: string
  createdAt: string
}

export interface MesaVotacion {
  id: string
  numeroMesa: string
  pabellon?: string
  aula?: string
  piso?: string
  localVotacion?: {
    nombre?: string
    direccion?: string
    region?: string
    provincia?: string
    distrito?: string
    latitud?: string
    longitud?: string
  }
}

export interface PlanchaPresidencial {
  id: string
  partidoPolitico?: {
    nombre: string
    logoUrl?: string
    resumen?: string
  }
  createdAt: string
}

export interface GuideData {
  instrucciones: InstruccionElector[]
  mesasVotacion: MesaVotacion[]
  planchasPresidenciales: PlanchaPresidencial[]
}

export async function getGuideData(): Promise<GuideData> {
  if (!supabase) {
    return {
      instrucciones: [],
      mesasVotacion: [],
      planchasPresidenciales: [],
    }
  }

  try {
    // Obtener instrucciones electorales
    const { data: instrucciones, error: instruccionesError } = await supabase
      .from('instruccion_elector')
      .select('*')
      .order('created_at', { ascending: false })

    if (instruccionesError) throw instruccionesError

    // Obtener mesas de votación con información del local
    const { data: mesas, error: mesasError } = await supabase
      .from('mesa_votacion')
      .select(`
        *,
        local_votacion:local_votacion_id (
          nombre,
          direccion,
          region,
          provincia,
          distrito,
          latitud,
          longitud
        )
      `)
      .order('numero_mesa', { ascending: true })
      .limit(100)

    if (mesasError) throw mesasError

    // Obtener planchas presidenciales con información del partido
    const { data: planchas, error: planchasError } = await supabase
      .from('plancha_presidencial')
      .select(`
        *,
        partido_politico:partido_politico_id (
          nombre,
          logo_url,
          resumen
        )
      `)
      .order('created_at', { ascending: false })

    if (planchasError) throw planchasError

    return {
      instrucciones: (instrucciones || []).map((inst: any) => ({
        id: inst.instruccion_elector_id.toString(),
        titulo: inst.titulo || 'Sin título',
        descripcion: inst.descripcion || '',
        categoria: inst.categoria || 'General',
        contenido: inst.contenido || '',
        mediaUrl: inst.media_url || undefined,
        createdAt: inst.created_at,
      })),
      mesasVotacion: (mesas || []).map((mesa: any) => ({
        id: mesa.mesa_votation_id.toString(),
        numeroMesa: mesa.numero_mesa || '',
        pabellon: mesa.pabellon || undefined,
        aula: mesa.aula || undefined,
        piso: mesa.piso || undefined,
        localVotacion: mesa.local_votacion ? {
          nombre: mesa.local_votacion.nombre,
          direccion: mesa.local_votacion.direccion,
          region: mesa.local_votacion.region,
          provincia: mesa.local_votacion.provincia,
          distrito: mesa.local_votacion.distrito,
          latitud: mesa.local_votacion.latitud,
          longitud: mesa.local_votacion.longitud,
        } : undefined,
      })),
      planchasPresidenciales: (planchas || []).map((plancha: any) => ({
        id: plancha.plancha_presidencial_id.toString(),
        partidoPolitico: plancha.partido_politico ? {
          nombre: plancha.partido_politico.nombre || '',
          logoUrl: plancha.partido_politico.logo_url || undefined,
          resumen: plancha.partido_politico.resumen || undefined,
        } : undefined,
        createdAt: plancha.created_at,
      })),
    }
  } catch (error) {
    console.error('Error fetching guide data:', error)
    return {
      instrucciones: [],
      mesasVotacion: [],
      planchasPresidenciales: [],
    }
  }
}




