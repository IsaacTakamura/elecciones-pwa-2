import { supabase } from './client'
import { newsArticles as mockNews, type NewsArticle } from '../../mockups/electoral-data'

// Función para extraer el dominio de una URL
function extractDomain(url: string | null): string {
  if (!url) return 'Fuente desconocida'
  
  try {
    const urlObj = new URL(url)
    let domain = urlObj.hostname
    
    // Remover www. si existe
    if (domain.startsWith('www.')) {
      domain = domain.substring(4)
    }
    
    // Capitalizar primera letra
    return domain.charAt(0).toUpperCase() + domain.slice(1)
  } catch {
    // Si no es una URL válida, intentar extraer dominio manualmente
    const match = url.match(/(?:https?:\/\/)?(?:www\.)?([^\/]+)/)
    if (match && match[1]) {
      return match[1].charAt(0).toUpperCase() + match[1].slice(1)
    }
    return 'Fuente desconocida'
  }
}

export async function getNewsArticles(): Promise<(NewsArticle & { candidateName?: string })[]> {
  if (!supabase) {
    return mockNews
  }

  try {
    const { data, error } = await supabase
      .from('noticia_candidato')
      .select(`
        *,
        candidato:candidato_id (
          nombre_completo
        )
      `)
      .order('fecha_publicacion', { ascending: false })
      .limit(100)

    if (error) throw error

    // Transform Supabase data to match our interface
    return (data || []).map((noticia: any) => {
      const fuenteUrl = noticia.fuente_url || ''
      const domain = extractDomain(fuenteUrl)
      
      return {
        id: noticia.noticia_candidato_id.toString(),
        title: noticia.titulo || 'Sin título',
        excerpt: noticia.contenido?.substring(0, 200) + (noticia.contenido?.length > 200 ? '...' : '') || 'Sin descripción disponible',
        date: formatDate(noticia.fecha_publicacion),
        source: domain, // Dominio extraído de la URL
        category: 'Política',
        link: fuenteUrl || '#',
        image: undefined,
        candidateName: noticia.candidato?.nombre_completo || undefined,
      }
    })
  } catch (error) {
    console.error('Error fetching news articles:', error)
    return mockNews
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toISOString().split('T')[0]
}


