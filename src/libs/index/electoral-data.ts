// Re-export types and use services with mock fallback
export type {
  ElectoralEvent,
  PoliticalParty,
  PresidentialCandidate,
  Candidate,
  Activity,
  Proposal,
  NewsArticle,
} from '../../mockups/electoral-data'

// Import services
import { getCandidates, getCandidateById } from '../../services/supabase/candidates.service'
import { getPoliticalParties, getPresidentialCandidates } from '../../services/supabase/parties.service'
import { getElectoralCalendar } from '../../services/supabase/calendar.service'
import { getNewsArticles } from '../../services/supabase/news.service'

// Import mocks as fallback
import {
  electoralCalendar as mockCalendar,
  politicalParties as mockParties,
  presidentialCandidates as mockPresidential,
  candidates as mockCandidates,
  newsArticles as mockNews,
} from '../../mockups/electoral-data'

// Export functions that use services with mock fallback
export async function getElectoralEvents() {
  try {
    return await getElectoralCalendar()
  } catch (error) {
    console.warn('Using mock calendar data:', error)
    return mockCalendar
  }
}

export async function getPoliticalPartiesData() {
  try {
    return await getPoliticalParties()
  } catch (error) {
    console.warn('Using mock parties data:', error)
    return mockParties
  }
}

export async function getPresidentialCandidatesData() {
  try {
    const data = await getPresidentialCandidates()
    // Transform if needed, otherwise use mock
    if (data.length === 0) return mockPresidential
    return data
  } catch (error) {
    console.warn('Using mock presidential candidates data:', error)
    return mockPresidential
  }
}

export async function getCandidatesData() {
  try {
    return await getCandidates()
  } catch (error) {
    console.warn('Using mock candidates data:', error)
    return mockCandidates
  }
}

export async function getNewsArticlesData() {
  try {
    return await getNewsArticles()
  } catch (error) {
    console.warn('Using mock news data:', error)
    return mockNews
  }
}

// Export synchronous versions for backward compatibility (use mocks)
export const electoralCalendar = mockCalendar
export const politicalParties = mockParties
export const presidentialCandidates = mockPresidential
export const candidates = mockCandidates
export const newsArticles = mockNews
