import { executeQuery } from './query-helper'
import { candidates as mockCandidates, type Candidate } from '../../mockups/electoral-data'

export async function getCandidates(): Promise<Candidate[]> {
  try {
    const data = await executeQuery(
      'candidates:all',
      async (client) => {
        if (!client) {
          return mockCandidates
        }

        const { data, error } = await client
          .from('candidato')
          .select(`
            *,
            partido_politico:partido_politico_id (
              nombre,
              logo_url
            ),
            candidatura (*)
          `)
          .order('nombre_completo', { ascending: true })

        if (error) throw error
        return data || []
      },
      5 * 60 * 1000 // 5 minutos de caché
    )

    if (!data || data.length === 0) {
      return mockCandidates
    }

    // Transform Supabase data to match our interface
    return data.map((candidato: any) => {
      // Obtener posición desde candidatura (la más reciente)
      const candidatura = candidato.candidatura && candidato.candidatura.length > 0 
        ? candidato.candidatura[0] 
        : null
      
      return {
        id: candidato.candidato_id.toString(),
        name: candidato.nombre_completo,
        position: mapCargoToPosition(candidatura?.cargo || null),
        party: candidato.partido_politico?.nombre || 'Sin partido',
        partyId: candidato.partido_politico_id?.toString() || '',
        region: candidatura?.region || candidato.region,
        image: candidato.foto_url,
        experience: candidato.biografia || '',
        education: candidato.educacion ? candidato.educacion.split(',') : [],
        cv: candidato.hoja_vida_url,
        recentActivity: [],
        proposals: [],
      }
    })
  } catch (error) {
    console.error('Error fetching candidates:', error)
    return mockCandidates
  }
}

export async function getCandidateById(id: string): Promise<Candidate | null> {
  try {
    const result = await executeQuery(
      `candidate:${id}`,
      async (client) => {
        if (!client) {
          return mockCandidates.find(c => c.id === id) || null
        }

        // Obtener candidato con relaciones
        const { data, error } = await client
          .from('candidato')
          .select(`
            *,
            partido_politico:partido_politico_id (*)
          `)
          .eq('candidato_id', id)
          .single()

        if (error) throw error
        if (!data) return null

        // Ejecutar todas las queries en paralelo para mejor rendimiento
        const [candidaturasResult, activitiesResult, proposalsResult, newsResult] = await Promise.all([
          client
            .from('candidatura')
            .select('*')
            .eq('candidato_id', id)
            .order('created_at', { ascending: false }),
          client
            .from('actividad_candidato')
            .select('*')
            .eq('candidato_id', id)
            .order('fecha', { ascending: false })
            .limit(20),
          client
            .from('propuesta_candidato')
            .select('*')
            .eq('candidato_id', id),
          client
            .from('noticia_candidato')
            .select('*')
            .eq('candidato_id', id)
            .order('fecha_publicacion', { ascending: false })
            .limit(10),
        ])

        const candidaturas = candidaturasResult.data || []
        const activities = activitiesResult.data || []
        const proposals = proposalsResult.data || []
        const news = newsResult.data || []

        // Obtener la candidatura más reciente para posición y región
        const candidaturaMasReciente = candidaturas && candidaturas.length > 0 
          ? candidaturas[0] 
          : null

        return {
          id: data.candidato_id.toString(),
          name: data.nombre_completo,
          position: mapCargoToPosition(candidaturaMasReciente?.cargo || null),
          party: data.partido_politico?.nombre || 'Sin partido',
          partyId: data.partido_politico_id?.toString() || '',
          region: candidaturaMasReciente?.region || data.region,
          image: data.foto_url,
          experience: data.biografia || '',
          education: data.educacion ? data.educacion.split(',') : [],
          cv: data.hoja_vida_url,
          recentActivity: (activities || []).map((act: any) => ({
            id: act.actividad_candidato_id.toString(),
            date: act.fecha ? new Date(act.fecha).toISOString().split('T')[0] : act.created_at,
            type: 'event' as const,
            title: act.titulo || '',
            description: act.descripcion || '',
          })),
          proposals: (proposals || []).map((prop: any) => ({
            id: prop.propuesta_candidato_id.toString(),
            title: prop.sector || 'Propuesta',
            sector: prop.sector || 'General',
            description: prop.descripcion || '',
            impact: '',
          })),
          // Agregar noticias y candidaturas como propiedades extendidas
          candidaturas: candidaturas || [],
          news: (news || []).map((noticia: any) => ({
            id: noticia.noticia_candidato_id.toString(),
            title: noticia.titulo || '',
            excerpt: noticia.contenido ? noticia.contenido.substring(0, 150) + '...' : '',
            date: noticia.fecha_publicacion ? new Date(noticia.fecha_publicacion).toISOString().split('T')[0] : '',
            source: 'El Comercio',
            category: 'Política',
            link: noticia.fuente_url || '#',
            image: undefined,
          })),
        } as Candidate & { candidaturas?: any[], news?: any[] }
      },
      10 * 60 * 1000 // 10 minutos de caché para detalles
    )

    return result
  } catch (error) {
    console.error('Error fetching candidate:', error)
    return mockCandidates.find(c => c.id === id) || null
  }
}

function mapCargoToPosition(cargo: string | null): 'president' | 'diputado' | 'senador' | 'andino' {
  if (!cargo) return 'diputado'
  const cargoLower = cargo.toLowerCase()
  if (cargoLower.includes('presidente') || cargoLower.includes('presidencial')) return 'president'
  if (cargoLower.includes('diputado') || cargoLower.includes('congresista')) return 'diputado'
  if (cargoLower.includes('senador')) return 'senador'
  if (cargoLower.includes('andino') || cargoLower.includes('parlamento')) return 'andino'
  return 'diputado'
}

// Función para obtener noticias de un candidato específico
export async function getCandidateNews(candidateId: string) {
  try {
    const data = await executeQuery(
      `candidate:${candidateId}:news`,
      async (client) => {
        if (!client) return []

        const { data, error } = await client
          .from('noticia_candidato')
          .select('*')
          .eq('candidato_id', candidateId)
          .order('fecha_publicacion', { ascending: false })
          .limit(20)

        if (error) throw error
        return data || []
      },
      3 * 60 * 1000 // 3 minutos de caché
    )

    return data.map((noticia: any) => ({
      id: noticia.noticia_candidato_id.toString(),
      title: noticia.titulo || '',
      excerpt: noticia.contenido ? noticia.contenido.substring(0, 150) + '...' : '',
      date: noticia.fecha_publicacion ? new Date(noticia.fecha_publicacion).toISOString().split('T')[0] : '',
      source: 'El Comercio',
      category: 'Política',
      link: noticia.fuente_url || '#',
      image: undefined,
    }))
  } catch (error) {
    console.error('Error fetching candidate news:', error)
    return []
  }
}

// Función para obtener candidaturas de un candidato
export async function getCandidateCandidaturas(candidateId: string) {
  try {
    return await executeQuery(
      `candidate:${candidateId}:candidaturas`,
      async (client) => {
        if (!client) return []

        const { data, error } = await client
          .from('candidatura')
          .select('*')
          .eq('candidato_id', candidateId)
          .order('created_at', { ascending: false })

        if (error) throw error
        return data || []
      },
      10 * 60 * 1000 // 10 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching candidaturas:', error)
    return []
  }
}


