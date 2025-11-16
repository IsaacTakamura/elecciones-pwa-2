# Guía de Deploy a Netlify

## 1. Prerequisitos

- Cuenta en [Netlify](https://netlify.com)
- Proyecto subido a GitHub
- Node.js instalado localmente

## 2. Preparar el Build Local

### Verificar que todo funciona:

```powershell
# Instalar dependencias (si es necesario)
npm install

# Verificar que compila sin errores
npm run build

# Ver el preview del build
npm run preview
```

Si `npm run build` es exitoso, deberías ver una carpeta `dist/` con los archivos compilados.

## 3. Opción A: Deploy Automático (Recomendado)

### 3.1 Conectar GitHub a Netlify

1. **Ve a [Netlify](https://app.netlify.com)** y haz login
2. **Haz click en "Add new site"** → "Import an existing project"
3. **Selecciona GitHub** como proveedor
4. **Autoriza Netlify** para acceder a tu repositorio
5. **Selecciona el repo** `elecciones-pwa-priv`
6. **Selecciona la rama:** `main` (o `feature/indexMejorado` si es rama experimental)

### 3.2 Configuración Automática

Netlify debería detectar automáticamente:
- **Build command:** `npm run build`
- **Publish directory:** `dist`

Si no lo detecta, configúralo manualmente.

### 3.3 Deploy

Haz click en **"Deploy site"** y listo. Cada vez que hagas push a GitHub, Netlify hará deploy automáticamente.

---

## 4. Opción B: Deploy Manual desde CLI

### 4.1 Instalar Netlify CLI

```powershell
npm install -g netlify-cli
```

### 4.2 Autenticarse

```powershell
netlify login
```

Se abrirá el navegador para autorizar.

### 4.3 Hacer Build

```powershell
npm run build
```

### 4.4 Deploy

```powershell
# Opción 1: Deploy interactivo (recomendado para primera vez)
netlify deploy

# Opción 2: Deploy directo a producción (después de confirmar)
netlify deploy --prod
```

Sigue las instrucciones en la terminal. Cuando pregunte:
- **Publish directory:** `dist`

---

## 5. Configuración de `netlify.toml` (Opcional pero Recomendado)

Crea el archivo `netlify.toml` en la raíz del proyecto:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[dev]
  command = "npm run dev:mobile"
  port = 5173

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[context.production]
  environment = { NODE_ENV = "production" }

[context.deploy-preview]
  environment = { NODE_ENV = "production" }

[context.branch-deploy]
  environment = { NODE_ENV = "production" }
```

Este archivo asegura que:
- ✅ El build usa `npm run build`
- ✅ La carpeta publicada es `dist`
- ✅ Las rutas SPA funcionan correctamente (redirect a `index.html`)
- ✅ Dev local usa `npm run dev:mobile` con hot reload

---

## 6. Variables de Entorno

Si necesitas variables secretas (ej: Supabase keys):

### En Netlify Dashboard:

1. Ve a **Site settings** → **Build & deploy** → **Environment**
2. Haz click en **Edit variables**
3. Agrega tus variables:
   ```
   VITE_SUPABASE_URL=https://...
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

### En tu proyecto (`.env.local`):

```
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=eyJ...
```

⚠️ **Importante:** No subes `.env.local` a GitHub. Netlify usa las variables del dashboard.

---

## 7. Verificar el Deploy

- **URL de producción:** Se mostrará en Netlify (ej: `https://elecciones-pwa.netlify.app`)
- **Deploy logs:** Ve a **Deploys** en el dashboard de Netlify
- **Build logs:** Haz click en cada deploy para ver detalles

---

## 8. Troubleshooting

### Error: "Build failed"

```powershell
# Verifica localmente que compila
npm run build

# Si hay errores, corrígelos antes de hacer push
npm run lint
```

### Error: "Cannot find module"

```powershell
# Limpia node_modules y reinstala
rm -r node_modules
npm install
npm run build
```

### Las rutas SPA no funcionan

Asegúrate de que `netlify.toml` tiene la redirección correcta (punto 5).

### Variables de entorno no se aplican

1. Reconstruye en Netlify (sin hacer push)
2. Ve a **Deploys** → **Trigger deploy** → **Deploy site**

---

## 9. Workflow Recomendado

1. **Desarrollo local:**
   ```powershell
   npm run dev       # Para web/laptop
   npm run dev:mobile  # Para celular
   ```

2. **Antes de hacer push:**
   ```powershell
   npm run lint      # Verifica sintaxis
   npm run build     # Verifica que compila
   ```

3. **Hacer push:**
   ```powershell
   git add .
   git commit -m "feat: descripción del cambio"
   git push origin main
   ```

4. **Netlify hace deploy automáticamente** ✅

---

## 10. Dominios Personalizados (Opcional)

1. Ve a **Site settings** → **Domain management**
2. Haz click en **Add custom domain**
3. Sigue las instrucciones para apuntar tu dominio

---

## Resumen Rápido

| Acción | Comando |
|--------|---------|
| Desarrollo web | `npm run dev` |
| Desarrollo móvil | `npm run dev:mobile` |
| Build para producción | `npm run build` |
| Login Netlify | `netlify login` |
| Deploy manual | `netlify deploy --prod` |
| Preview build | `npm run preview` |

---

**¡Tu app estará en vivo en Netlify en minutos!** 🚀
