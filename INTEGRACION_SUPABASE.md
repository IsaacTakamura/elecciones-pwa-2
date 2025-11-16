# Integración con Supabase - Resumen

## ✅ Tareas Completadas

### 1. Instalación y Configuración
- ✅ Instalado `@supabase/supabase-js`
- ✅ Creado cliente de Supabase en `src/services/supabase/client.ts`
- ✅ Creado archivo `.env.example` con las variables necesarias

### 2. Reorganización de Mocks
- ✅ Creada carpeta `src/mockups/` para mantener los datos mock organizados
- ✅ Movidos todos los mocks:
  - `src/mockups/electoral-data.ts` - Datos principales (candidatos, partidos, noticias, calendario)
  - `src/mockups/calendario-data.ts` - Datos del calendario electoral
  - `src/mockups/featured-candidates.ts` - Candidatos destacados

### 3. Servicios de Supabase
Creados servicios en `src/services/supabase/`:
- ✅ `candidates.service.ts` - Gestión de candidatos
- ✅ `parties.service.ts` - Gestión de partidos políticos y planchas presidenciales
- ✅ `calendar.service.ts` - Gestión del calendario electoral
- ✅ `news.service.ts` - Gestión de noticias
- ✅ `index.ts` - Exportaciones centralizadas

### 4. Actualización de Importaciones
- ✅ Actualizado `src/libs/index/electoral-data.ts` para usar servicios con fallback a mocks
- ✅ Actualizado `src/libs/calendario/election-data.ts` para usar mocks
- ✅ Actualizado `src/pages/home/HomePage.tsx` y `page.tsx` para usar mocks de featured candidates

## 🔧 Configuración Necesaria

### Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
```

### Uso de los Servicios

Los servicios funcionan automáticamente con fallback a mocks:

```typescript
import { getCandidates, getPoliticalParties } from '@/services/supabase'

// Si Supabase está configurado, usa datos reales
// Si no, usa mocks automáticamente
const candidates = await getCandidates()
const parties = await getPoliticalParties()
```

## ⚠️ Campos y Tablas Faltantes

Revisa el archivo `CAMPOS_FALTANTES.md` para ver la lista completa de campos que necesitas agregar a tu base de datos en Supabase.

### Resumen de Campos Críticos:

1. **`partido_politico`**:
   - `color_hex` - Color para UI
   - `sigla` - Sigla del partido
   - Cambiar `anio_fundacion` a `integer`

2. **`calendario_electoral`**:
   - `fecha_evento` - Fecha específica del evento
   - `region` (opcional)

3. **`plancha_presidencial`**:
   - `candidato_presidente_id`
   - `candidato_vicepresidente_id`

4. **`noticia_candidato`**:
   - `resumen`
   - `fuente_nombre`
   - `categoria`
   - `imagen_url`

5. **`propuesta_candidato`**:
   - `titulo`
   - `impacto`

6. **`actividad_candidato`**:
   - `tipo_actividad`

## 📝 Notas Importantes

- Los mocks se mantienen como respaldo y se usan automáticamente si Supabase no está disponible
- Todos los servicios tienen manejo de errores y fallback a mocks
- La aplicación funcionará correctamente incluso sin conexión a Supabase
- Los tipos TypeScript se mantienen en `src/mockups/` para consistencia





