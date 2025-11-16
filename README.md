# Elecciones PWA - Aplicación Web Progresiva Electoral

Aplicación web progresiva (PWA) diseñada para informar a los ciudadanos sobre las elecciones, candidatos, partidos políticos y noticias electorales. Optimizada para personas de todas las edades con una interfaz intuitiva y fácil de usar.

## 🚀 Características Principales

- **PWA Completa**: Instalable en móviles y escritorio
- **Modo Offline**: Funciona sin conexión a internet
- **Interfaz Tipo TikTok**: Navegación de noticias con scroll vertical intuitivo
- **Diseño Responsive**: Optimizado para móvil, tablet y desktop
- **Información Electoral Completa**: Candidatos, partidos, calendario y noticias
- **Comparación de Candidatos**: Herramienta para comparar propuestas
- **Guía Interactiva**: Tutorial para nuevos usuarios

## 📱 Cómo Funciona la Página Web

### Navegación Principal

La aplicación cuenta con un sistema de navegación intuitivo mediante un **sidebar** (menú lateral) que permite acceder a todas las secciones:

1. **Inicio**: Página principal con resumen de información electoral
2. **Calendario Electoral**: Eventos y fechas importantes de las elecciones
3. **Agrupaciones Políticas**: Lista de partidos políticos con sus detalles
4. **Candidatos**: Información detallada de cada candidato
5. **Noticias**: Feed de noticias tipo TikTok con scroll vertical
6. **Comparar Propuestas**: Herramienta para comparar candidatos
7. **Información**: Guía y ayuda sobre la aplicación

### Páginas y Funcionalidades

#### 🏠 Página de Inicio
- Resumen de información electoral
- Accesos rápidos a las secciones principales
- Noticias destacadas
- Estadísticas rápidas

#### 📅 Calendario Electoral
- Vista mensual de eventos electorales
- Filtros por tipo de evento
- Detalles de cada evento al hacer clic
- Indicadores visuales de fechas importantes

#### 🏛️ Agrupaciones Políticas
- Lista completa de partidos políticos
- Información de cada partido
- Logo y colores identificativos
- Candidatos asociados

#### 👥 Candidatos
- **Lista de candidatos**: Vista lateral con filtros por partido
- **Detalles del candidato**: Información completa organizada en pestañas:
  - **Info**: Información básica, experiencia y educación
  - **CV**: Hoja de vida descargable
  - **Actividad**: Eventos y actividades recientes
  - **Propuestas**: Propuestas por sector
  - **Noticias**: Feed tipo TikTok con noticias del candidato
- **Modo offline**: Descarga de información para consulta sin internet
- **Filtros**: Búsqueda por partido político

#### 📰 Noticias Electorales (Tipo TikTok)
La sección de noticias utiliza un diseño innovador tipo TikTok que permite:

- **Scroll Vertical**: Navegación intuitiva deslizando hacia arriba/abajo
- **Una Noticia por Pantalla**: Enfoque en el contenido sin distracciones
- **Múltiples Formas de Navegación**:
  - **Móvil**: Deslizamiento táctil (swipe)
  - **Desktop**: Rueda del mouse o teclado (flechas ↑↓)
  - **Tablet**: Botones de navegación laterales
- **Indicadores Visuales**: Muestra la posición actual en el feed
- **Información Completa**: Título, contenido, fuente, fecha y candidato relacionado
- **Responsive**: Se adapta perfectamente a cualquier tamaño de pantalla

#### ⚖️ Comparar Propuestas
- Selección de múltiples candidatos
- Comparación lado a lado de propuestas
- Filtros por sector o tema
- Vista clara de diferencias y similitudes

#### ℹ️ Información
- Guía de uso de la aplicación
- Preguntas frecuentes
- Información sobre las elecciones
- Tutorial interactivo

### Características Técnicas

#### Modo Offline
- **Caché Inteligente**: Almacena datos para uso sin conexión
- **Sincronización Automática**: Actualiza cuando hay conexión
- **Indicadores Visuales**: Muestra el estado de conexión
- **Descarga Selectiva**: Permite descargar candidatos específicos

#### Optimización de Rendimiento
- **Code Splitting**: Carga solo lo necesario
- **Lazy Loading**: Componentes cargados bajo demanda
- **Caché de Datos**: Reduce llamadas a la API
- **Peso Optimizado**: Menos de 500KB de JavaScript

#### Responsive Design
- **Mobile First**: Diseñado primero para móviles
- **Breakpoints**: Adaptación a tablet y desktop
- **Touch Friendly**: Botones y áreas táctiles optimizadas
- **Navegación Adaptativa**: Sidebar en móvil, fijo en desktop

## 📁 Estructura de Carpetas

src/
│
├── app/                     # Configuración general de la app
│   ├── providers/           # Providers globales (AuthProvider, ThemeProvider…)
│   ├── router/              # Configuración de rutas con react-router
│   └── index.tsx            # Root layout / punto de entrada de la app
│
├── features/                # Dominios de negocio / módulos independientes
│   ├── auth/                # Ej: autenticación
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types.ts
│   ├── reports/             # Ej: módulo de reportes, etc.
│   └── ...
│
├── pages/                   # Páginas del enrutador
│   ├── home/
│   ├── login/
│   ├── dashboard/
│   └── ...
│
├── components/              # Componentes reutilizables
│   ├── ui/                  # Pequeños componentes atómicos (Button, Card…)
│   ├── layout/              # Layouts reutilizables (DashboardLayout…)
│   └── shared/              # Otros componentes compartidos
│
├── hooks/                   # Hooks globales y personalizados
│   ├── useCandidates.ts     # Hook para cargar y cachear candidatos
│   ├── useCandidateDetails.ts # Hook para detalles de candidatos con caché
│   ├── useNews.ts           # Hook para cargar noticias con caché
│   ├── useComparison.ts     # Hook para comparar candidatos con caché
│   ├── useGuide.ts          # Hook para guía interactiva con soporte offline
│   ├── usePWAInstall.ts     # Hook para instalación PWA (móvil/escritorio)
│   ├── use-offline-sync.ts  # Hook para sincronización offline
│   └── ...
│
├── services/                # Acceso a datos (Supabase, APIs externas)
│   ├── supabase/
│   │   ├── client.ts        # Instancia del cliente de supabase
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   └── ...
│   └── ...
│
├── libs/                    # Utilidades puras o librerías internas
│   ├── pwa/                 # Cosas propias del PWA: service worker, manifest…
│   ├── utils.ts
│   ├── validators.ts
│   └── constants.ts
│
├── store/                   # Estado global (Zustand, Jotai, Redux…)
│   ├── auth.store.ts
│   ├── ui.store.ts
│   └── ...
│
├── assets/                  # Imágenes, íconos, fuentes
│
├── styles/                  # Estilos globales
│   └── globals.css
│
└── index.html

### Tomar en cuenta para el PWA
Tu carpeta libs/pwa queda dedicada para:

 - service-worker

 - manifest

 - utils de instalación

 - eventos online/offline

 siempre con la idea de Un acoplamiento bajo (o "débil") es lo ideal

#### Instalación de la PWA
La aplicación incluye un sistema de instalación PWA accesible desde el sidebar:
- **Hook `usePWAInstall`**: Detecta si la app es instalable y maneja el proceso de instalación
- **Modal de instalación**: Permite elegir entre instalación móvil o de escritorio
- **Detección automática**: Reconoce el tipo de dispositivo y muestra instrucciones apropiadas
- **Soporte multiplataforma**: Funciona en Chrome, Edge, Safari, Firefox y otros navegadores compatibles

## 🎯 Experiencia de Usuario

### Primera Visita
- **Tutorial Interactivo**: Al abrir la aplicación por primera vez, se muestra un tutorial guiado
- **Navegación Intuitiva**: Iconos claros y etiquetas descriptivas
- **Feedback Visual**: Animaciones suaves y transiciones para mejorar la experiencia

### Navegación Tipo TikTok en Noticias
La sección de noticias implementa una experiencia similar a TikTok:

1. **Visualización Full-Screen**: Cada noticia ocupa toda la pantalla disponible
2. **Scroll Natural**: 
   - En móvil: Desliza hacia arriba para la siguiente noticia, hacia abajo para la anterior
   - En desktop: Usa la rueda del mouse o las flechas del teclado
3. **Indicadores de Progreso**: Puntos en la parte inferior muestran cuántas noticias hay y en cuál estás
4. **Navegación Rápida**: Botones laterales en tablet/desktop para saltar entre noticias
5. **Información Contextual**: Cada noticia muestra:
   - Título destacado
   - Contenido completo
   - Candidato relacionado (si aplica)
   - Fuente y fecha
   - Categoría

### Modo Offline
- **Detección Automática**: La app detecta cuando no hay conexión
- **Indicador Visual**: Muestra un banner cuando estás offline
- **Datos Cacheados**: Accede a información previamente descargada
- **Sincronización**: Al recuperar conexión, sincroniza automáticamente

## 🛠️ Tecnologías Utilizadas

- **React 18**: Framework principal
- **Vite**: Build tool y dev server
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos utility-first
- **Supabase**: Backend y base de datos
- **Service Workers**: Para funcionalidad PWA y offline
- **React Router**: Navegación (si se implementa)

## 📦 Instalación y Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

## 🎨 Diseño y UX

### Principios de Diseño
- **Simplicidad**: Interfaz limpia sin elementos innecesarios
- **Accesibilidad**: Contraste adecuado, tamaños de fuente legibles
- **Consistencia**: Mismo estilo visual en toda la aplicación
- **Feedback**: Respuesta visual a cada interacción

### Paleta de Colores
- **Primario**: #15376a (Azul oscuro)
- **Secundario**: #bf0909 (Rojo)
- **Neutros**: Escala de grises para textos y fondos
- **Neomorphismo**: Sombras suaves para profundidad visual

## 📋 Reglas de Desarrollo

1. **Optimización de Peso**:
   - La app debe pesar menos de 300–500kb de JS
   - Aplicar code splitting con React.lazy y Suspense
   - Usar tree-shaking correcto
   - No incluir librerías pesadas
   - Imágenes en WebP o AVIF
   - UI con Tailwind CSS, sin MUI ni AntDesign

2. **Optimización de Rendimiento**:
   - React.memo para componentes costosos o listas
   - useCallback para funciones pasadas como props
   - useMemo para cálculos o filtrados
   - Zustand o Jotai como estado global
   - Lógica de Supabase modular en /services/

3. **PWA y Offline**:
   - Service worker con caching inteligente
   - Manifest optimizado
   - Eventos online/offline
   - Lógica de instalación PWA

4. **Multiplataforma**:
   - Web normal
   - PWA instalable
   - App móvil con Capacitor (sin modificar el core)
   - App de escritorio con Tauri o Electron

5. **Código**:
   - Cada archivo listo para copiar y pegar
   - Priorizar rendimiento, poco peso y compatibilidad móvil

## 👥 Audiencia Objetivo

**Página diseñada para personas mayores, adultos y jóvenes**

La aplicación está diseñada pensando en:
- **Facilidad de uso**: Interfaz intuitiva que no requiere conocimientos técnicos
- **Legibilidad**: Textos grandes y contrastes adecuados
- **Navegación simple**: Menús claros y accesos directos
- **Feedback visual**: Animaciones suaves que mantienen la atención
- **Experiencia familiar**: Diseño tipo TikTok en noticias para usuarios acostumbrados a redes sociales
- **Información clara**: Contenido organizado y fácil de entender

## 📄 Licencia

Este proyecto es de uso educativo, competitivo y democrático.