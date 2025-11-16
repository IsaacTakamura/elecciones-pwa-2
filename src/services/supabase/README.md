# Servicios de Supabase

Esta carpeta contiene los servicios para conectar con Supabase. Todos los servicios tienen fallback automático a datos mock si Supabase no está configurado o hay un error.

## Configuración

1. Crea un archivo `.env` en la raíz del proyecto con:
```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
```

2. Los servicios automáticamente detectarán si las credenciales están disponibles.

## Servicios Disponibles

### `candidates.service.ts`
- `getCandidates()` - Obtiene todos los candidatos con información básica
- `getCandidateById(id)` - Obtiene un candidato completo por ID con todas sus relaciones:
  - Información personal y biografía
  - Actividades recientes (`actividad_candidato`)
  - Propuestas (`propuesta_candidato`)
  - Candidaturas (`candidatura`)
  - Noticias relacionadas (`noticia_candidato`)
- `getCandidateNews(candidateId)` - Obtiene noticias específicas de un candidato
- `getCandidateCandidaturas(candidateId)` - Obtiene las candidaturas de un candidato

#### Tablas de Supabase utilizadas:
- `candidato` - Información principal de los candidatos
- `actividad_candidato` - Actividades y eventos del candidato
- `propuesta_candidato` - Propuestas y planes del candidato
- `candidatura` - Candidaturas del candidato (cargo, región, tipo de elección)
- `noticia_candidato` - Noticias relacionadas con el candidato
- `partido_politico` - Información del partido político (relación)

### `parties.service.ts`
- `getPoliticalParties()` - Obtiene todos los partidos políticos
- `getPresidentialCandidates()` - Obtiene las planchas presidenciales

### `calendar.service.ts`
- `getCalendarioElectoralEvents()` - Obtiene eventos del calendario electoral desde la tabla `calendario_electoral` (formato CalendarioElectoralEvent)
- `getTareasMiembroMesa()` - Obtiene tareas para miembros de mesa desde la tabla `tarea_miembro_mesa` (formato TareaMiembroMesa)
- `getAllCalendarioEvents()` - Obtiene y combina todos los eventos del calendario (electorales + tareas de miembros de mesa)
- `getElectoralCalendar()` - Obtiene el calendario electoral (formato ElectoralEvent, compatibilidad con código legacy)

#### Tablas de Supabase utilizadas:
- `calendario_electoral` - Eventos del calendario electoral general
- `tarea_miembro_mesa` - Tareas específicas para miembros de mesa electoral

### `news.service.ts`
- `getNewsArticles()` - Obtiene todas las noticias desde la tabla `noticia_candidato`
  - Extrae automáticamente el dominio de `fuente_url` como fuente
  - Incluye información del candidato relacionado si está disponible
  - Ordena por fecha de publicación (más recientes primero)
  - Limita a 100 noticias

#### Tablas de Supabase utilizadas:
- `noticia_candidato` - Noticias relacionadas con candidatos
  - Campos: `titulo`, `contenido`, `fecha_publicacion`, `fuente_url`, `candidato_id`
- `candidato` - Información del candidato (relación)

### `comparison.service.ts`
- `getComparisonData(candidateIds)` - Obtiene datos completos para comparar candidatos
  - Incluye información del candidato, propuestas y planes de gobierno del partido
  - Agrupa propuestas y planes por sector
  - Optimizado para comparar hasta 2 candidatos

#### Tablas de Supabase utilizadas:
- `candidato` - Información principal de los candidatos
- `propuesta_candidato` - Propuestas individuales de cada candidato
- `plan_gobierno` - Planes de gobierno de los partidos políticos
- `partido_politico` - Información del partido (relación)
- `candidatura` - Candidaturas del candidato (para determinar posición y región)

### `guide.service.ts`
- `getGuideData()` - Obtiene datos para la guía de mesa de partes
  - Instrucciones electorales (`instruccion_elector`)
  - Mesas de votación con información de locales (`mesa_votacion`, `local_votacion`)
  - Planchas presidenciales con información de partidos (`plancha_presidencial`, `partido_politico`)
  - Optimizado para funcionar online y offline

#### Tablas de Supabase utilizadas:
- `instruccion_elector` - Instrucciones y guías para electores
- `mesa_votacion` - Información de mesas de votación
- `local_votacion` - Información de locales de votación (relación)
- `plancha_presidencial` - Planchas presidenciales
- `partido_politico` - Información del partido (relación)

## Uso

```typescript
import { getCandidates, getPoliticalParties } from '@/services/supabase'

// Los servicios retornan datos de Supabase o mocks automáticamente
const candidates = await getCandidates()
const parties = await getPoliticalParties()

// Ejemplo de uso del calendario
import { 
  getCalendarioElectoralEvents, 
  getTareasMiembroMesa, 
  getAllCalendarioEvents 
} from '@/services/supabase'

// Obtener solo eventos electorales
const eventosElectorales = await getCalendarioElectoralEvents()

// Obtener solo tareas de miembros de mesa
const tareasMiembros = await getTareasMiembroMesa()

// Obtener todos los eventos combinados
const todosLosEventos = await getAllCalendarioEvents()

// Ejemplo de uso de candidatos
import { getCandidates, getCandidateById, getCandidateNews } from '@/services/supabase'

// Obtener lista de candidatos
const candidates = await getCandidates()

// Obtener detalles completos de un candidato (incluye actividades, propuestas, noticias)
const candidate = await getCandidateById('123')

// Obtener solo noticias de un candidato
const candidateNews = await getCandidateNews('123')

// Ejemplo de uso de noticias
import { getNewsArticles } from '@/services/supabase/news.service'

// Obtener todas las noticias (con dominio extraído de fuente_url)
const news = await getNewsArticles()

// Ejemplo de uso del comparador
import { getComparisonData } from '@/services/supabase/comparison.service'

// Obtener datos para comparar 2 candidatos
const comparisonData = await getComparisonData(['candidateId1', 'candidateId2'])

// Ejemplo de uso de la guía
import { getGuideData } from '@/services/supabase/guide.service'

// Obtener datos de la guía (instrucciones, mesas, planchas)
const guideData = await getGuideData()
```

## Hooks Personalizados

Para optimizar el rendimiento y la experiencia de usuario, se recomienda usar los hooks personalizados en lugar de llamar directamente a los servicios:

### `useCandidates` (src/hooks/useCandidates.ts)
- Carga la lista de candidatos con caché automático (5 minutos)
- Maneja estados de carga y errores
- Proporciona función `refresh()` para actualizar datos

```typescript
import { useCandidates } from '@/hooks/useCandidates'

const { candidates, isLoading, error, refresh } = useCandidates()
```

### `useCandidateDetails` (src/hooks/useCandidateDetails.ts)
- Carga detalles completos de un candidato con caché (10 minutos)
- Evita cargas duplicadas del mismo candidato
- Limpia automáticamente el caché cuando excede 50 entradas

```typescript
import { useCandidateDetails } from '@/hooks/useCandidateDetails'

const { candidate, candidateNews, isLoading, loadDetails } = useCandidateDetails()

// Cargar detalles de un candidato
loadDetails('123')
```

### `useNews` (src/hooks/useNews.ts)
- Carga noticias electorales con caché automático (3 minutos)
- Maneja estados de carga y errores
- Proporciona función `refresh()` para actualizar noticias
- Incluye información del candidato relacionado cuando está disponible

```typescript
import { useNews } from '@/hooks/useNews'

const { news, isLoading, error, refresh } = useNews()
```

### `useComparison` (src/hooks/useComparison.ts)
- Carga datos de comparación con caché automático (5 minutos)
- Optimizado para comparar hasta 2 candidatos
- Incluye propuestas de candidatos y planes de gobierno de partidos
- Limpia automáticamente el caché cuando excede 20 entradas

```typescript
import { useComparison } from '@/hooks/useComparison'

const { comparisonData, isLoading, error, loadComparison } = useComparison()

// Cargar comparación de candidatos
loadComparison(['candidateId1', 'candidateId2'])
```

### `useGuide` (src/hooks/useGuide.ts)
- Carga datos de la guía con caché automático (10 minutos)
- Soporte completo para modo offline
- Función `downloadForOffline()` para descargar contenido específico
- Detecta automáticamente el estado de conexión
- Usa localStorage y offlineManager para persistencia

```typescript
import { useGuide } from '@/hooks/useGuide'

const { guideData, isLoading, error, isOffline, refresh, downloadForOffline, isDownloaded } = useGuide()

// Descargar contenido para uso offline
downloadForOffline()
```

## Fallback a Mocks

Si Supabase no está configurado o hay un error, los servicios automáticamente retornan los datos mock de `src/mockups/`. Esto asegura que la aplicación siempre funcione, incluso sin conexión a Supabase.

## Optimizaciones de Rendimiento

- **Caché en memoria**: Los hooks implementan caché para evitar llamadas redundantes
- **Carga lazy**: Los detalles de candidatos se cargan solo cuando se necesitan
- **Memoización**: Los hooks usan `useMemo` y `useCallback` para optimizar re-renders
- **Componentes memoizados**: Los componentes de lista usan `React.memo` para evitar re-renders innecesarios
- **Soporte offline**: El hook `useGuide` permite descargar contenido para uso offline
- **Detección de conexión**: Los hooks detectan automáticamente el estado online/offline


