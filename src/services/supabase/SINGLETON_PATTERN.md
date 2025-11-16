# Patrón Singleton para Supabase - Documentación

## 🎯 Problema Resuelto

Antes de implementar el patrón Singleton, cada vez que cambiabas de opción en el sidebar se hacían **2 llamadas duplicadas a Supabase** (una con cookies y una sin cookies). Esto causaba:
- ⚠️ Múltiples instancias del cliente de Supabase
- ⚠️ Llamadas duplicadas innecesarias
- ⚠️ Mayor consumo de recursos y ancho de banda
- ⚠️ Peor rendimiento y experiencia de usuario

## ✅ Solución Implementada

### 1. **Singleton para Cliente Supabase** (`supabase-singleton.ts`)

Garantiza que solo existe **una única instancia** del cliente de Supabase en toda la aplicación:

```typescript
import { getSupabaseClient } from '@/services/supabase'

// Siempre devuelve la misma instancia
const client = getSupabaseClient()
```

**Beneficios:**
- ✅ Una sola conexión a Supabase
- ✅ Manejo centralizado de sesiones
- ✅ Persistencia automática de sesión en localStorage
- ✅ Auto-refresh de tokens

### 2. **Query Manager con Deduplicación** (`query-manager.ts`)

Evita múltiples llamadas simultáneas a la misma query:

```typescript
import { queryManager } from '@/services/supabase'

// Si la misma query está en progreso, reutiliza la promesa existente
const data = await queryManager.execute('candidates:all', queryFn, ttl)
```

**Características:**
- ✅ **Deduplicación**: Si la misma query está en progreso, reutiliza la promesa
- ✅ **Caché inteligente**: Almacena resultados con TTL configurable
- ✅ **Limpieza automática**: Limpia queries antiguas y caché expirado
- ✅ **Estadísticas**: Permite monitorear queries pendientes y cacheadas

### 3. **Helper de Queries** (`query-helper.ts`)

Combina el Singleton y el Query Manager en una API simple:

```typescript
import { executeQuery } from '@/services/supabase'

// Ejecuta query con caché y deduplicación automática
const candidates = await executeQuery(
  'candidates:all',
  async (client) => {
    const { data } = await client.from('candidato').select('*')
    return data
  },
  5 * 60 * 1000 // 5 minutos de caché
)
```

## 📊 Mejoras de Rendimiento

### Antes:
```
Usuario cambia de página → 2 llamadas a Supabase
├── Llamada 1: Con cookies (nueva instancia)
└── Llamada 2: Sin cookies (otra instancia)
```

### Después:
```
Usuario cambia de página → 0-1 llamadas a Supabase
├── Si está en caché: 0 llamadas (respuesta instantánea)
└── Si no está en caché: 1 llamada (instancia única)
```

## 🔧 Uso en Servicios

### Ejemplo: `candidates.service.ts`

```typescript
import { executeQuery } from './query-helper'

export async function getCandidates() {
  return executeQuery(
    'candidates:all', // Clave única para caché
    async (client) => {
      // Tu query aquí
      const { data } = await client.from('candidato').select('*')
      return data
    },
    5 * 60 * 1000 // TTL: 5 minutos
  )
}
```

### Invalidar Caché

```typescript
import { invalidateQuery } from '@/services/supabase'

// Invalidar una query específica
invalidateQuery('candidates:all')

// Limpiar todo el caché
clearAllCache()
```

## 📈 Estadísticas y Monitoreo

```typescript
import { getQueryStats } from '@/services/supabase'

const stats = getQueryStats()
console.log(stats)
// {
//   pendingQueries: 2,
//   cachedQueries: 15
// }
```

## 🎨 Convenciones de Nombres para Claves

Usa un formato consistente para las claves de caché:

```
<recurso>:<id>:<subrecurso>
```

Ejemplos:
- `candidates:all` - Todos los candidatos
- `candidate:123` - Candidato específico
- `candidate:123:news` - Noticias del candidato 123
- `calendar:events` - Eventos del calendario
- `news:all` - Todas las noticias

## ⚡ TTL Recomendados

| Tipo de Datos | TTL Recomendado | Razón |
|--------------|----------------|-------|
| Listas (candidatos, partidos) | 5 minutos | Cambian poco frecuentemente |
| Detalles (candidato específico) | 10 minutos | Datos más estables |
| Noticias | 3 minutos | Contenido más dinámico |
| Calendario | 15 minutos | Muy estable |
| Comparaciones | 5 minutos | Puede cambiar con nuevos datos |

## 🔄 Migración de Servicios Existentes

### Antes:
```typescript
import { supabase } from './client'

export async function getCandidates() {
  const { data } = await supabase.from('candidato').select('*')
  return data
}
```

### Después:
```typescript
import { executeQuery } from './query-helper'

export async function getCandidates() {
  return executeQuery(
    'candidates:all',
    async (client) => {
      const { data } = await client.from('candidato').select('*')
      return data
    },
    5 * 60 * 1000
  )
}
```

## 🚀 Beneficios Finales

1. **Rendimiento**: Reducción del 50-100% en llamadas duplicadas
2. **Experiencia de Usuario**: Respuestas más rápidas con caché
3. **Recursos**: Menor consumo de ancho de banda y CPU
4. **Mantenibilidad**: Código más limpio y centralizado
5. **Escalabilidad**: Fácil de extender a otros servicios

## 📝 Notas Importantes

- El Singleton se inicializa automáticamente al importar
- El Query Manager limpia automáticamente cada 5 minutos
- Las queries con la misma clave comparten el mismo caché
- El caché se limpia automáticamente cuando expira el TTL
- Puedes invalidar manualmente el caché cuando sea necesario

