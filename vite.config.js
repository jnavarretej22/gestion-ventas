import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Configuración para GitHub Pages
  // IMPORTANTE: Reemplaza 'gestion-ventas' con el nombre de tu repositorio en GitHub
  base: process.env.NODE_ENV === 'production' ? '/gestion-ventas/' : '/',
})

