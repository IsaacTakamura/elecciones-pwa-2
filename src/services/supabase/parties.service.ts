import { executeQuery } from './query-helper'
import { politicalParties as mockParties, type PoliticalParty } from '../../mockups/electoral-data'

export interface PartyWithDetails extends PoliticalParty {
  sitioWeb?: string
  ideologia?: string
  planchasPresidenciales?: PresidentialCandidate[]
  planesGobierno?: GovernmentPlan[]
}

export interface PresidentialCandidate {
  id: string
  presidente: {
    id: string
    nombre: string
    foto?: string
    biografia?: string
  }
  vicepresidente1?: {
    id: string
    nombre: string
    foto?: string
  }
  vicepresidente2?: {
    id: string
    nombre: string
    foto?: string
  }
  planGobiernoUrl?: string
}

export interface GovernmentPlan {
  id: string
  sector: string
  contenido: string
  fuenteUrl?: string
}

export interface CandidateProposal {
  id: string
  sector: string
  descripcion: string
  fuenteUrl?: string
}

export async function getPoliticalParties(): Promise<PartyWithDetails[]> {
  try {
    return await executeQuery(
      'parties:all',
      async (client) => {
        if (!client) {
          return mockParties.map(p => ({ ...p } as PartyWithDetails))
        }

        const { data, error } = await client
          .from('partido_politico')
          .select('*')
          .order('nombre', { ascending: true })

        if (error) throw error

        // Transform Supabase data to match our interface
        return (data || []).map((partido: any) => ({
          id: partido.partido_politico_id.toString(),
          name: partido.nombre,
          acronym: extractAcronym(partido.nombre),
          color: getColorForParty(partido.partido_politico_id),
          logo: partido.logo_url,
          description: partido.resumen || partido.ideologia || '',
          foundedYear: partido.anio_fundacion ? extractYear(partido.anio_fundacion) : 2000,
          sitioWeb: partido.sitio_web,
          ideologia: partido.ideologia,
        } as PartyWithDetails))
      },
      5 * 60 * 1000 // 5 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching political parties:', error)
    return mockParties.map(p => ({ ...p } as PartyWithDetails))
  }
}

export async function getPresidentialCandidates(partyId?: string): Promise<PresidentialCandidate[]> {
  try {
    return await executeQuery(
      partyId ? `presidential:party:${partyId}` : 'presidential:all',
      async (client) => {
        if (!client) {
          const { presidentialCandidates: mockPresidential } = await import('../../mockups/electoral-data')
          return mockPresidential.map(c => ({
            id: c.id,
            presidente: { id: c.id, nombre: c.name },
            vicepresidente1: c.vicepresident ? { id: '', nombre: c.vicepresident } : undefined,
          }))
        }

        // Obtener planchas presidenciales con relaciones
        let query = client
          .from('plancha_presidencial')
          .select(`
            *,
            partido:partido_politico_id (*),
            presidente:presidente_id (
              candidato_id,
              nombre_completo,
              foto_url,
              biografia
            ),
            vicepresidente1:vicepresidente1_id (
              candidato_id,
              nombre_completo,
              foto_url
            ),
            vicepresidente2:vicepresidente2_id (
              candidato_id,
              nombre_completo,
              foto_url
            )
          `)

        if (partyId) {
          query = query.eq('partido_politico_id', partyId)
        }

        const { data, error } = await query

        if (error) throw error

        return (data || []).map((plancha: any) => ({
          id: plancha.plancha_presidencial_id.toString(),
          presidente: {
            id: plancha.presidente?.candidato_id?.toString() || '',
            nombre: plancha.presidente?.nombre_completo || '',
            foto: plancha.presidente?.foto_url,
            biografia: plancha.presidente?.biografia,
          },
          vicepresidente1: plancha.vicepresidente1 ? {
            id: plancha.vicepresidente1.candidato_id?.toString() || '',
            nombre: plancha.vicepresidente1.nombre_completo || '',
            foto: plancha.vicepresidente1.foto_url,
          } : undefined,
          vicepresidente2: plancha.vicepresidente2 ? {
            id: plancha.vicepresidente2.candidato_id?.toString() || '',
            nombre: plancha.vicepresidente2.nombre_completo || '',
            foto: plancha.vicepresidente2.foto_url,
          } : undefined,
          planGobiernoUrl: plancha.plan_gobierno_url,
        }))
      },
      5 * 60 * 1000 // 5 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching presidential candidates:', error)
    const { presidentialCandidates: mockPresidential } = await import('../../mockups/electoral-data')
    return mockPresidential.map(c => ({
      id: c.id,
      presidente: { id: c.id, nombre: c.name },
      vicepresidente1: c.vicepresident ? { id: '', nombre: c.vicepresident } : undefined,
    }))
  }
}

export async function getGovernmentPlans(partyId: string): Promise<GovernmentPlan[]> {
  try {
    return await executeQuery(
      `government-plans:party:${partyId}`,
      async (client) => {
        if (!client) return []

        const { data, error } = await client
          .from('plan_gobierno')
          .select('*')
          .eq('partido_politico_id', partyId)
          .order('sector', { ascending: true })

        if (error) throw error

        return (data || []).map((plan: any) => ({
          id: plan.plan_gobierno_id.toString(),
          sector: plan.sector || 'General',
          contenido: plan.contenido || '',
          fuenteUrl: plan.fuente_url,
        }))
      },
      10 * 60 * 1000 // 10 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching government plans:', error)
    return []
  }
}

export async function getPresidentialProposals(partyId: string): Promise<CandidateProposal[]> {
  try {
    return await executeQuery(
      `presidential-proposals:party:${partyId}`,
      async (client) => {
        if (!client) return []

        // Primero obtener la plancha presidencial del partido
        const { data: planchas, error: planchasError } = await client
          .from('plancha_presidencial')
          .select('presidente_id')
          .eq('partido_politico_id', partyId)
          .limit(1)

        if (planchasError) throw planchasError
        if (!planchas || planchas.length === 0) return []

        const presidenteId = planchas[0].presidente_id
        if (!presidenteId) return []

        // Obtener propuestas del presidente
        const { data: propuestas, error: propuestasError } = await client
          .from('propuesta_candidato')
          .select('*')
          .eq('candidato_id', presidenteId)
          .order('sector', { ascending: true })

        if (propuestasError) throw propuestasError

        return (propuestas || []).map((prop: any) => ({
          id: prop.propuesta_candidato_id.toString(),
          sector: prop.sector || 'General',
          descripcion: prop.descripcion || '',
          fuenteUrl: prop.fuente_url,
        }))
      },
      10 * 60 * 1000 // 10 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching presidential proposals:', error)
    return []
  }
}

export async function getPartyWithDetails(partyId: string): Promise<PartyWithDetails | null> {
  try {
    return await executeQuery(
      `party:${partyId}:details`,
      async (client) => {
        if (!client) {
          return mockParties.find(p => p.id === partyId) as PartyWithDetails || null
        }

        // Obtener partido
        const { data: party, error: partyError } = await client
          .from('partido_politico')
          .select('*')
          .eq('partido_politico_id', partyId)
          .single()

        if (partyError) throw partyError
        if (!party) return null

        // Obtener datos relacionados en paralelo
        const [planchas, planes] = await Promise.all([
          getPresidentialCandidates(partyId),
          getGovernmentPlans(partyId),
        ])

        return {
          id: party.partido_politico_id.toString(),
          name: party.nombre,
          acronym: extractAcronym(party.nombre),
          color: getColorForParty(party.partido_politico_id),
          logo: party.logo_url,
          description: party.resumen || party.ideologia || '',
          foundedYear: party.anio_fundacion ? extractYear(party.anio_fundacion) : 2000,
          sitioWeb: party.sitio_web,
          ideologia: party.ideologia,
          planchasPresidenciales: planchas,
          planesGobierno: planes,
        }
      },
      10 * 60 * 1000 // 10 minutos de caché
    )
  } catch (error) {
    console.error('Error fetching party details:', error)
    return null
  }
}

function extractAcronym(name: string): string {
  if (!name) return 'PP'
  const words = name.split(' ')
  if (words.length >= 2) {
    return words.map(w => w[0]).join('').substring(0, 2).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

function extractYear(dateValue: any): number {
  if (!dateValue) return 2000
  if (typeof dateValue === 'number') return dateValue
  if (typeof dateValue === 'string') {
    // Si es un time without time zone, intentar extraer año
    const yearMatch = dateValue.match(/\d{4}/)
    if (yearMatch) return parseInt(yearMatch[0])
    return 2000
  }
  if (dateValue instanceof Date) return dateValue.getFullYear()
  return 2000
}

function getColorForParty(id: number): string {
  const colors = ['#bf0909', '#15376a', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']
  return colors[id % colors.length]
}

