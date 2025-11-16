// Mock data for electoral information - Moved to mockups folder
// This data is used as fallback when Supabase is not available

export interface ElectoralEvent {
  id: string
  date: string
  title: string
  description: string
  type: 'election' | 'deadline' | 'poll' | 'debate' | 'registration'
  region?: string
}

export interface PoliticalParty {
  id: string
  name: string
  acronym: string
  color: string
  logo?: string
  description: string
  foundedYear: number
}

export interface PresidentialCandidate {
  id: string
  name: string
  party: string
  partyId: string
  image?: string
  vicepresident: string
  experience: string
  education: string[]
  proposals: string[]
}

export interface Candidate {
  id: string
  name: string
  position: 'president' | 'diputado' | 'senador' | 'andino'
  party: string
  partyId: string
  region?: string
  image?: string
  experience: string
  education: string[]
  cv?: string
  recentActivity: Activity[]
  proposals: Proposal[]
}

export interface Activity {
  id: string
  date: string
  type: 'event' | 'declaration' | 'meeting'
  title: string
  description: string
}

export interface Proposal {
  id: string
  title: string
  sector: string
  description: string
  impact: string
}

export interface NewsArticle {
  id: string
  title: string
  excerpt: string
  date: string
  source: string
  category: string
  link: string
  image?: string
}

// Electoral Calendar Data
export const electoralCalendar: ElectoralEvent[] = [
  {
    id: '1',
    date: '2025-01-15',
    title: 'Plazo registro candidatos presidenciales',
    description: 'Última fecha para registrar candidaturas presidenciales',
    type: 'deadline',
  },
  {
    id: '2',
    date: '2025-02-20',
    title: 'Debate presidencial nacional',
    description: 'Primer debate entre candidatos presidenciales',
    type: 'debate',
  },
  {
    id: '3',
    date: '2025-03-10',
    title: 'Encuesta nacional',
    description: 'Encuesta oficial de preferencias electorales',
    type: 'poll',
  },
  {
    id: '4',
    date: '2025-04-06',
    title: 'Elecciones generales',
    description: 'Votación para presidente, diputados, senadores y Parlamento Andino',
    type: 'election',
    region: 'Nacional',
  },
  {
    id: '5',
    date: '2025-04-20',
    title: 'Plazo designación miembros de mesa',
    description: 'Designación de miembros de mesa electorales',
    type: 'registration',
  },
]

// Political Parties
export const politicalParties: PoliticalParty[] = [
  {
    id: 'pp1',
    name: 'Movimiento Progresista',
    acronym: 'MP',
    color: '#bf0909',
    description: 'Movimiento político de izquierda comprometido con reformas sociales',
    foundedYear: 2010,
  },
  {
    id: 'pp2',
    name: 'Unión Democrática',
    acronym: 'UD',
    color: '#15376a',
    description: 'Partido demócrata centrado en gobernanza y desarrollo institucional',
    foundedYear: 2008,
  },
  {
    id: 'pp3',
    name: 'Alianza Nacional',
    acronym: 'AN',
    color: '#f59e0b',
    description: 'Coalición de partidos con énfasis en economía de mercado',
    foundedYear: 2015,
  },
  {
    id: 'pp4',
    name: 'Frente Popular',
    acronym: 'FP',
    color: '#10b981',
    description: 'Organización política con enfoque en justicia social',
    foundedYear: 2012,
  },
]

// Presidential Candidates
export const presidentialCandidates: PresidentialCandidate[] = [
  {
    id: 'pres1',
    name: 'Dr. Carlos Mendoza Rivera',
    party: 'Movimiento Progresista',
    partyId: 'pp1',
    vicepresident: 'Lic. María González López',
    experience: '25 años en política y administración pública',
    education: ['Licenciatura en Derecho', 'Maestría en Ciencias Políticas'],
    proposals: [
      'Reforma tributaria progresiva',
      'Fortalecimiento del sistema de salud',
      'Educación tecnológica para todos',
    ],
  },
  {
    id: 'pres2',
    name: 'Ing. Roberto Sánchez Acosta',
    party: 'Unión Democrática',
    partyId: 'pp2',
    vicepresident: 'Dra. Patricia Rojas Herrera',
    experience: '30 años en sector empresarial y gobernanza',
    education: ['Ingeniería Industrial', 'MBA en Administración'],
    proposals: [
      'Desarrollo de infraestructura',
      'Estabilidad macroeconómica',
      'Reforma institucional',
    ],
  },
]

// Candidates for various positions
export const candidates: Candidate[] = [
  {
    id: 'can1',
    name: 'Lic. Ana Torres Campos',
    position: 'diputado',
    party: 'Movimiento Progresista',
    partyId: 'pp1',
    region: 'Lima',
    experience: '15 años en activismo social',
    education: ['Derecho', 'Especialización en DDHH'],
    cv: 'https://example.com/cv/ana-torres.pdf',
    recentActivity: [
      {
        id: 'act1',
        date: '2025-01-10',
        type: 'event',
        title: 'Foro de justicia social en San Isidro',
        description: 'Participación en foro sobre políticas sociales',
      },
      {
        id: 'act2',
        date: '2025-01-05',
        type: 'declaration',
        title: 'Declaración sobre reforma educativa',
        description: 'Posición sobre cambios en educación pública',
      },
    ],
    proposals: [
      {
        id: 'prop1',
        title: 'Reforma educativa integral',
        sector: 'Educación',
        description: 'Mejora de acceso a educación de calidad',
        impact: 'Beneficiará a 2 millones de estudiantes',
      },
    ],
  },
]

// News Articles
export const newsArticles: NewsArticle[] = [
  {
    id: 'news1',
    title: 'Candidatos presidenciales confirman participación en primer debate',
    excerpt: 'Los dos principales candidatos presidenciales confirmaron su asistencia al primer debate nacional...',
    date: '2025-01-14',
    source: 'El Comercio',
    category: 'Política',
    link: '#',
  },
  {
    id: 'news2',
    title: 'Encuesta: Preferencias electorales muestran competencia cerrada',
    excerpt: 'Última encuesta nacional muestra una contienda muy competida entre los principales candidatos...',
    date: '2025-01-13',
    source: 'El Comercio',
    category: 'Política',
    link: '#',
  },
]





