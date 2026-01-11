# 🚀 Guía de Despliegue en GitHub Pages

Esta guía te ayudará a subir tu proyecto a GitHub y desplegarlo en GitHub Pages de forma gratuita.

## 📋 Tabla de Contenidos

1. [Preparar el proyecto para Git](#1-preparar-el-proyecto-para-git)
2. [Subir a GitHub](#2-subir-a-github)
3. [Configurar GitHub Pages](#3-configurar-github-pages)
4. [Instalar dependencias para despliegue](#4-instalar-dependencias-para-despliegue)
5. [Configurar el proyecto](#5-configurar-el-proyecto)
6. [Desplegar](#6-desplegar)
7. [Solución de Problemas](#7-solución-de-problemas)

---

## 1. Preparar el proyecto para Git

### 1.1 Verificar que Git esté instalado

```bash
git --version
```

Si no está instalado, instálalo según tu sistema operativo.

### 1.2 Inicializar Git en el proyecto

```bash
cd /home/janavarrete/Documentos/PERSONALES/Proyecto/GestionVentas
git init
```

### 1.3 Crear archivo .gitignore

Si no existe, crea un archivo `.gitignore` en la raíz del proyecto con este contenido:

```gitignore
# Dependencies
node_modules/
/.pnp
.pnp.js

# Testing
/coverage

# Production
/build
/dist

# Misc
.DS_Store
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Editor directories and files
.idea/
.vscode/
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Vite
.vite/
```

### 1.4 Hacer el primer commit

```bash
# Agregar todos los archivos
git add .

# Hacer el commit inicial
git commit -m "Initial commit: Sistema de Gestión de Ventas"
```

---

## 2. Subir a GitHub

### 2.1 Crear un repositorio en GitHub

1. Ve a [GitHub.com](https://github.com) e inicia sesión
2. Haz clic en el botón **"+"** en la esquina superior derecha
3. Selecciona **"New repository"**
4. Completa los datos:
   - **Repository name**: `gestion-ventas` (o el nombre que prefieras)
   - **Description**: "Sistema de gestión de ventas white-label con React y Vite"
   - **Visibility**: Elige **Public** (necesario para GitHub Pages gratuito) o **Private** (requiere plan de pago)
   - **NO marques** "Initialize this repository with a README" (ya tienes archivos)
5. Haz clic en **"Create repository"**

### 2.2 Conectar el repositorio local con GitHub

GitHub te mostrará comandos similares a estos. Ejecútalos en tu terminal:

```bash
# Agregar el repositorio remoto (reemplaza TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/gestion-ventas.git

# Cambiar el nombre de la rama principal a 'main' (si es necesario)
git branch -M main

# Subir el código
git push -u origin main
```

**Si GitHub te pide autenticación:**

- **Opción 1**: Usa un Personal Access Token (recomendado)
  - Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
  - Genera un nuevo token con permisos `repo`
  - Úsalo como contraseña cuando Git te la pida

- **Opción 2**: Configura SSH (más seguro a largo plazo)
  ```bash
  # Generar clave SSH (si no tienes una)
  ssh-keygen -t ed25519 -C "tu_email@ejemplo.com"
  
  # Copiar la clave pública
  cat ~/.ssh/id_ed25519.pub
  
  # Agregar la clave en GitHub: Settings → SSH and GPG keys → New SSH key
  ```

### 2.3 Verificar que se subió correctamente

Refresca la página de tu repositorio en GitHub. Deberías ver todos tus archivos.

---

## 3. Configurar GitHub Pages

### 3.1 Habilitar GitHub Pages

1. Ve a tu repositorio en GitHub
2. Haz clic en **Settings** (Configuración)
3. En el menú lateral izquierdo, busca **Pages**
4. En **Source**, selecciona:
   - **Branch**: `gh-pages`
   - **Folder**: `/ (root)`
5. Haz clic en **Save**

**Nota**: Por ahora verás un error 404, eso es normal. Se solucionará después del despliegue.

---

## 4. Instalar dependencias para despliegue

### 4.1 Instalar gh-pages

En tu terminal, ejecuta:

```bash
npm install --save-dev gh-pages
```

Este paquete te ayudará a desplegar automáticamente en GitHub Pages.

---

## 5. Configurar el proyecto

### 5.1 Actualizar vite.config.js

El archivo `vite.config.js` ya está configurado, pero **IMPORTANTE**: debes actualizar el nombre del repositorio.

Abre `vite.config.js` y reemplaza `'gestion-ventas'` con el nombre real de tu repositorio:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // IMPORTANTE: Reemplaza 'gestion-ventas' con el nombre de tu repositorio
  base: process.env.NODE_ENV === 'production' ? '/gestion-ventas/' : '/',
})
```

**Ejemplo**: Si tu repositorio se llama `mi-tienda`, cambia a:
```javascript
base: process.env.NODE_ENV === 'production' ? '/mi-tienda/' : '/',
```

### 5.2 Actualizar package.json

El archivo `package.json` ya tiene los scripts necesarios. Solo verifica que tenga:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 5.3 Configurar React Router para GitHub Pages

**IMPORTANTE**: Para que las rutas funcionen correctamente en GitHub Pages, necesitas usar `HashRouter` en lugar de `BrowserRouter`.

Abre `src/App.jsx` y cambia:

```javascript
// ANTES (no funciona bien en GitHub Pages)
import { BrowserRouter } from 'react-router-dom';

// DESPUÉS (funciona en GitHub Pages)
import { HashRouter } from 'react-router-dom';
```

Y en el return, cambia:

```javascript
// ANTES
<BrowserRouter>
  {/* ... */}
</BrowserRouter>

// DESPUÉS
<HashRouter>
  {/* ... */}
</HashRouter>
```

**Nota**: Con `HashRouter`, las URLs tendrán un `#` antes de la ruta (ej: `https://usuario.github.io/gestion-ventas/#/productos`). Esto es normal y necesario para GitHub Pages.

---

## 6. Desplegar

### 6.1 Hacer commit de los cambios

```bash
# Agregar los cambios
git add .

# Hacer commit
git commit -m "Configurar proyecto para GitHub Pages"

# Subir los cambios
git push
```

### 6.2 Desplegar en GitHub Pages

Ejecuta el comando de despliegue:

```bash
npm run deploy
```

Este comando:
1. Ejecutará `predeploy` (que hace `npm run build`)
2. Creará una rama `gh-pages` automáticamente
3. Subirá los archivos compilados a esa rama
4. GitHub Pages los servirá automáticamente

### 6.3 Verificar el despliegue

1. Ve a tu repositorio en GitHub
2. Ve a **Settings** → **Pages**
3. Verás la URL de tu sitio: `https://TU_USUARIO.github.io/gestion-ventas/`
4. Espera 1-2 minutos y visita la URL

**¡Listo!** Tu aplicación estará en línea. 🎉

---

## 7. Actualizar el sitio después de cambios

Cada vez que hagas cambios y quieras actualizar el sitio:

```bash
# 1. Hacer commit de los cambios
git add .
git commit -m "Descripción de los cambios"
git push

# 2. Desplegar
npm run deploy
```

El sitio se actualizará automáticamente en 1-2 minutos.

---

## 8. Solución de Problemas

### Error: "gh-pages: command not found"

```bash
# Reinstalar gh-pages
npm install --save-dev gh-pages
```

### Error: "404 en las rutas"

**Solución**: Asegúrate de usar `HashRouter` en lugar de `BrowserRouter en `src/App.jsx`.

### Error: "Module not found"

```bash
# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error: "Build failed"

1. Verifica que todos los archivos estén en GitHub
2. Revisa los logs de build en la terminal
3. Asegúrate de que `package.json` tenga todos los scripts necesarios

### Error: "Imágenes no se muestran"

- Verifica que las rutas de imágenes sean relativas o absolutas desde la raíz
- Asegúrate de que las imágenes estén en la carpeta `public/` si usas rutas absolutas
- Las rutas deben comenzar con `/imagenes/...` (con la barra inicial)

### El sitio muestra "404" o página en blanco

1. Verifica que el nombre del repositorio en `vite.config.js` coincida exactamente con tu repositorio
2. Espera 2-3 minutos después del despliegue
3. Verifica en GitHub → Settings → Pages que la rama `gh-pages` esté seleccionada

### Las rutas no funcionan (404 al navegar)

**Solución definitiva**: Usa `HashRouter` en lugar de `BrowserRouter`. Esto es necesario para GitHub Pages.

---

## 📝 Notas Importantes

1. **Datos en localStorage**: Los datos se guardan en el navegador del usuario, no en el servidor. Si necesitas persistencia en el servidor, deberás implementar un backend.

2. **Imágenes**: Asegúrate de que todas las imágenes estén en la carpeta `public/` y que estén subidas a GitHub.

3. **Actualizaciones**: Después de hacer `npm run deploy`, el sitio se actualizará automáticamente en 1-2 minutos.

4. **Backup**: GitHub actúa como backup de tu código. Siempre haz commits antes de hacer cambios importantes.

5. **URLs con Hash**: Con `HashRouter`, las URLs tendrán un `#` (ej: `/#/productos`). Esto es normal y necesario para GitHub Pages.

6. **Repositorio público**: Para usar GitHub Pages gratis, el repositorio debe ser público. Si necesitas privacidad, considera usar Vercel o Netlify.

---

## 🚀 Comandos Rápidos

```bash
# Desarrollo local
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Subir cambios a GitHub
git add .
git commit -m "Descripción de los cambios"
git push

# Desplegar en GitHub Pages
npm run deploy
```

---

## 📚 Recursos Adicionales

- [Documentación de GitHub Pages](https://docs.github.com/en/pages)
- [Documentación de Vite](https://vitejs.dev/)
- [Documentación de React Router](https://reactrouter.com/)
- [Documentación de gh-pages](https://github.com/tschaub/gh-pages)

---

## ✅ Checklist de Despliegue

- [ ] Git inicializado
- [ ] Repositorio creado en GitHub
- [ ] Código subido a GitHub
- [ ] `gh-pages` instalado
- [ ] `vite.config.js` configurado con el nombre correcto del repositorio
- [ ] `package.json` tiene los scripts `predeploy` y `deploy`
- [ ] `BrowserRouter` cambiado a `HashRouter` en `App.jsx`
- [ ] GitHub Pages habilitado en Settings
- [ ] `npm run deploy` ejecutado exitosamente
- [ ] Sitio accesible en la URL de GitHub Pages

---

¡Feliz despliegue! 🎉
