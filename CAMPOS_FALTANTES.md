# Campos y Tablas Faltantes en la Base de Datos

Este documento identifica los campos y tablas que se usan en el código pero que podrían no estar completamente mapeados en el esquema de Supabase.

## Tabla: `candidato`

### Campos que podrían faltar o necesitar ajuste:
1. **`cargo`** - Se usa para mapear a `position` (president, diputado, senador, andino)
   - **Estado**: Existe en `candidatura.cargo` pero no directamente en `candidato`
   - **Recomendación**: Agregar campo `cargo` en `candidato` o usar relación con `candidatura`
   - **Estado**: ✅ Existe: al final de **`candidatura`**, hay un candidato_id

2. **`partido_politico_id`** - Ya existe, pero necesita relación correcta
   - **Estado**: ✅ Existe

3. **`foto_url`** - Ya existe como `foto_url`
   - **Estado**: ✅ Existe

4. **`hoja_vida_url`** - Ya existe
   - **Estado**: ✅ Existe

5. **`region`** - Ya existe
   - **Estado**: ✅ Existe

6. **`educacion`** - Existe pero como string, se necesita como array
   - **Estado**: Existe como `character varying`
   - **Recomendación**: Mantener como string y separar por comas en el código, o crear tabla relacionada `educacion_candidato`
   - **Estado**: se mantiene como string

7. **`biografia`** - Se usa para `experience`
   - **Estado**: ✅ Existe

### Relaciones que se necesitan:
- ✅ `actividad_candidato` - Ya existe
- ✅ `propuesta_candidato` - Ya existe
- ✅ `candidatura` - Existe 

## Tabla: `partido_politico`

### Campos que podrían faltar:
1. **`color`** - Color del partido para UI (hex code)
   - **Estado**: se trabajara con puro logo_url
   - **Recomendación**: A futuro Agregar campo `color_hex character varying` (pero ahora no)

2. **`acronym`** - Sigla del partido (ej: "MP", "UD")
   - **Estado**: se trabajara con el nombre varchar **partido_politico.nombre**
   - **Recomendación**: A futuro Agregar campo `sigla character varying` o calcular desde `nombre`(ahora no)

3. **`foundedYear`** - Año de fundación
   - **Estado**: Existe como `anio_fundacion` pero tipo `time without time zone` (incorrecto)
   - **Recomendación**: Cambiar a `integer` o `date` (no se puede modificar por ahora, ajustar el front)

### Campos existentes que están bien:
- ✅ `nombre` - name
- ✅ `logo_url` - logo
- ✅ `resumen` - description
- ✅ `ideologia` - description adicional

## Tabla: `calendario_electoral`

### Campos que podrían faltar:
1. **`fecha` o `date`** - Fecha específica del evento
   - **Estado**: Utilizar `created_at`
   

2. **`tipo` o `type`** - Tipo de evento (elecciones, plazos, miembros)
   - **Estado**: Existe `categoria` pero puede necesitar mapeo
   - **Recomendación**: Asegurar que `categoria` tenga valores consistentes


## Tabla: `plancha_presidencial`

### Campos que podrían faltar:
1. **Relación con candidatos** - No hay relación directa con `candidato`
   - **Estado**: usar la tabla **partido_politico**

2. **`vicepresident`** - Nombre del vicepresidente
   - **Estado**: ❌ No existe
   - **Recomendación**: Usar relación con `candidato` o agregar campo `vicepresidente_nombre`

3. **`proposals`** - Propuestas de la plancha
   - **Estado**: Usar `propuesta_candidato` relacionada con los candidatos de la plancha

## Tabla: `noticia_candidato`

### Campos que podrían faltar:
1. **`excerpt`** - Resumen de la noticia
   - **Estado**: generar desde `contenido`

2. **`source`** - Fuente de la noticia
   - **Estado**: Usar `fuente_url` pero no el nombre de la fuente
   

3. **`category`** - Categoría de la noticia
   - **Estado**: ❌ No existe y no usar
   - **Recomendación**: Agregar campo `categoria character varying`

4. **`image`** - Imagen de la noticia
   - **Estado**: no usar, no es necesario

## Tabla: `propuesta_candidato`

### Campos que podrían faltar:
1. **`title`** - Título de la propuesta
   - **Estado**: usar `descripcion`
   
