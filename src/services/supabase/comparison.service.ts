import { supabase } from './client'
import type { Candidate } from '../../mockups/electoral-data'

export interface CandidateProposal {
  id: string
  sector: string
  description: string
  sourceUrl?: string
}

export interface PartyPlan {
  id: string
  sector: string
  content: string
  sourceUrl?: string
}

export interface ComparisonCandidate {
  id: string
  name: string
  position: string
  party: string
  partyId: string
  region?: string
  image?: string
  experience: string
  education: string[]
  proposals: CandidateProposal[]
  partyPlans: PartyPlan[]
}

export async function getComparisonData(candidateIds: string[]): Promise<ComparisonCandidate[]> {
  if (!supabase || candidateIds.length === 0) {
    return []
  }

  try {
    // Obtener candidatos con sus relaciones
    const { data: candidates, error: candidatesError } = await supabase
      .from('candidato')
      .select(`
        *,
        partido_politico:partido_politico_id (
          nombre,
          logo_url
        ),
        candidatura (*)
      `)
      .in('candidato_id', candidateIds)

    if (candidatesError) throw candidatesError
    if (!candidates || candidates.length === 0) return []

    // Obtener propuestas de candidatos
    const { data: proposals, error: proposalsError } = await supabase
      .from('propuesta_candidato')
      .select('*')
      .in('candidato_id', candidateIds)

    if (proposalsError) throw proposalsError

    // Obtener IDs de partidos políticos
    const partyIds = candidates
      .map((c: any) => c.partido_politico_id)
      .filter((id: any) => id !== null)

    // Obtener planes de gobierno de los partidos
    const { data: partyPlans, error: plansError } = await supabase
      .from('plan_gobierno')
      .select('*')
      .in('partido_politico_id', partyIds)

    if (plansError) throw plansError

    // Agrupar propuestas y planes por candidato/partido
    const proposalsByCandidate = new Map<string, CandidateProposal[]>()
    const plansByParty = new Map<string, PartyPlan[]>()

    ;(proposals || []).forEach((prop: any) => {
      const candidateId = prop.candidato_id.toString()
      if (!proposalsByCandidate.has(candidateId)) {
        proposalsByCandidate.set(candidateId, [])
      }
      proposalsByCandidate.get(candidateId)!.push({
        id: prop.propuesta_candidato_id.toString(),
        sector: prop.sector || 'General',
        description: prop.descripcion || '',
        sourceUrl: prop.fuente_url || undefined,
      })
    })

    ;(partyPlans || []).forEach((plan: any) => {
      const partyId = plan.partido_politico_id.toString()
      if (!plansByParty.has(partyId)) {
        plansByParty.set(partyId, [])
      }
      plansByParty.get(partyId)!.push({
        id: plan.plan_gobierno_id.toString(),
        sector: plan.sector || 'General',
        content: plan.contenido || '',
        sourceUrl: plan.fuente_url || undefined,
      })
    })

    // Obtener la candidatura más reciente para cada candidato
    const getMostRecentCandidatura = (candidaturas: any[]) => {
      if (!candidaturas || candidaturas.length === 0) return null
      return candidaturas.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0]
    }

    // Mapear candidatos a formato de comparación
    return candidates.map((candidato: any) => {
      const candidatura = getMostRecentCandidatura(candidato.candidatura || [])
      const candidateId = candidato.candidato_id.toString()
      const partyId = candidato.partido_politico_id?.toString()

      return {
        id: candidateId,
        name: candidato.nombre_completo || '',
        position: mapCargoToPosition(candidatura?.cargo || null),
        party: candidato.partido_politico?.nombre || 'Sin partido',
        partyId: partyId || '',
        region: candidatura?.region || candidato.region,
        image: candidato.foto_url,
        experience: candidato.biografia || '',
        education: candidato.educacion ? candidato.educacion.split(',') : [],
        proposals: proposalsByCandidate.get(candidateId) || [],
        partyPlans: partyId ? (plansByParty.get(partyId) || []) : [],
      }
    })
  } catch (error) {
    console.error('Error fetching comparison data:', error)
    return []
  }
}

function mapCargoToPosition(cargo: string | null): string {
  if (!cargo) return 'Diputado'
  const cargoLower = cargo.toLowerCase()
  if (cargoLower.includes('presidente') || cargoLower.includes('presidencial')) return 'Presidente'
  if (cargoLower.includes('diputado') || cargoLower.includes('congresista')) return 'Diputado'
  if (cargoLower.includes('senador')) return 'Senador'
  if (cargoLower.includes('andino') || cargoLower.includes('parlamento')) return 'Parlamento Andino'
  return 'Diputado'
}




