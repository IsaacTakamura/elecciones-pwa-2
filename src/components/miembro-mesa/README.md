# Verificación de Miembros de Mesa

Sistema completo para verificar si un usuario es miembro de mesa electoral y acceder a toda su información relacionada.

## Características

### 1. Búsqueda y Verificación
- Búsqueda por DNI (8 dígitos)
- Validación de formato de DNI peruano
- Verificación en base de datos
- Mensajes claros si no es miembro

### 2. Información Mostrada (si es miembro)

#### A. Información General
- Tipo de miembro (titular/suplente)
- Rol específico (presidente, secretario, vocal, etc.)
- Número de orden en la mesa
- Estado actual
- Información de la mesa asignada

#### B. Ubicación del Local de Votación
- Nombre del local
- Dirección completa
- Región, provincia, distrito
- Mapa interactivo con OpenStreetMap
- Botones para abrir Google Maps y Waze
- Cálculo de distancia desde ubicación actual
- Información de la mesa dentro del local (pabellón, aula, piso)

#### C. Calendario y Tareas
- Cronograma completo con fechas importantes
- Tareas específicas por realizar
- Estado de cada tarea (completado, hoy, próximas)
- Notas adicionales del calendario

#### D. Proceso Electoral
- Timeline del día electoral (hora por hora)
- Responsabilidades específicas según rol
- Checklist de actividades
- Documentos que debe llevar

#### E. Seguridad
- Protocolo de identificación de votantes
- Manejo de incidentes
- Contactos de emergencia (ONPE, Policía, Bomberos)
- Medidas sanitarias
- Seguridad de materiales electorales
- Qué hacer ante irregularidades

#### F. Marco Legal
- Derechos y deberes del miembro de mesa
- Remuneración y compensaciones
- Sanciones por inasistencia
- Normativa electoral aplicable
- Enlaces a documentos legales

## Estructura de Archivos

```
src/components/miembro-mesa/
├── MiembroMesaModal.tsx          # Componente principal con búsqueda y tabs
├── sections/
│   ├── InformacionGeneralSection.tsx  # Información básica del miembro
│   ├── UbicacionSection.tsx           # Mapa y ubicación
│   ├── CalendarioSection.tsx          # Tareas y cronograma
│   ├── ProcesoSection.tsx             # Timeline del día electoral
│   ├── SeguridadSection.tsx           # Protocolos de seguridad
│   └── LegalSection.tsx                # Marco legal
└── README.md
```

## Servicios

### `miembro-mesa.service.ts`

Funciones principales:
- `validarDNI(dni: string)`: Valida formato de DNI peruano
- `buscarMiembroMesaPorDNI(dni: string)`: Busca información completa
- `obtenerUbicacionActual()`: Obtiene ubicación GPS del usuario
- `calcularDistancia(lat1, lon1, lat2, lon2)`: Calcula distancia en km

## Uso

### Desde el Sidebar

1. El usuario hace clic en el botón "Miembro de Mesa" en el sidebar
2. Se abre el modal de búsqueda
3. El usuario ingresa su DNI
4. El sistema busca y muestra la información si es miembro

### Integración

El componente está integrado en `src/components/navigation/sidebar.tsx`:

```tsx
import MiembroMesaModal from '../miembro-mesa/MiembroMesaModal'

// En el componente:
<MiembroMesaModal
  isOpen={showMiembroMesaModal}
  onClose={() => setShowMiembroMesaModal(false)}
  onMinimize={() => setShowMiembroMesaModal(false)}
/>
```

## Base de Datos

### Tablas Requeridas

1. **votante**: Información básica del votante
   - `id`, `dni`, `mesa_votacion_id`

2. **miembro_mesa**: Registro de miembros
   - `id`, `tipo`, `rol`, `orden`, `estado`, `votante_id`, `mesa_votacion_id`

3. **mesa_votacion**: Detalles de la mesa
   - `id`, `numero_mesa`, `pabellon`, `aula`, `piso`, `local_votacion_id`

4. **local_votacion**: Ubicación del local
   - `id`, `nombre`, `direccion`, `region`, `provincia`, `distrito`, `latitud`, `longitud`

5. **tarea_miembro_mesa**: Tareas a realizar
   - `id`, `titulo`, `descripcion`, `categoria`

6. **calendario_miembro_mesa**: Calendario con fechas
   - `id`, `fecha`, `notas`, `tarea_id`

### Relaciones

- `votante` → `miembro_mesa` (uno a muchos)
- `miembro_mesa` → `mesa_votacion` (muchos a uno)
- `mesa_votacion` → `local_votacion` (muchos a uno)
- `calendario_miembro_mesa` → `tarea_miembro_mesa` (muchos a uno)

## Características Técnicas

### Frontend
- React con TypeScript
- Tailwind CSS para estilos
- Diseño responsive (mobile-first)
- Tabs para organizar información
- Integración con OpenStreetMap (gratuito)
- Geolocalización del usuario
- Loading states y error handling

### Backend
- Supabase para consultas
- Query optimizado con JOINs
- Validación de DNI
- Manejo de errores robusto

### Seguridad
- Validación de formato de DNI
- Protección de datos personales
- Rate limiting recomendado en producción
- HTTPS obligatorio

## Mejoras Futuras

- [ ] Notificaciones push para recordatorios
- [ ] Modo offline con caché
- [ ] Descarga de guía en PDF
- [ ] Videos de capacitación integrados
- [ ] Chat de soporte
- [ ] Integración con Google Maps API (si se requiere)
- [ ] Plano/diagrama del local de votación
- [ ] Recordatorios automáticos de tareas

## Notas

- El mapa usa OpenStreetMap como alternativa gratuita a Google Maps
- La geolocalización requiere permisos del navegador
- El cálculo de distancia usa la fórmula de Haversine
- Los datos se obtienen en tiempo real desde Supabase

