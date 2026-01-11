# Sistema E-Commerce White-Label

Sistema de comercio electrónico completamente configurable mediante un único archivo de configuración.

## 🚀 Inicio Rápido

### Instalación

```bash
npm install
```

### Desarrollo

```bash
npm run dev
```

### Construcción

```bash
npm run build
```

## ⚙️ Configuración

Toda la configuración del sistema se encuentra en `src/config/store.config.js`. Modifica este archivo para personalizar:

- Identidad de la tienda (nombre, logo, slogan)
- Paleta de colores
- Información de contacto
- Redes sociales
- Configuración de negocio (moneda, impuestos, envíos)
- Textos y etiquetas
- Métodos de pago
- Estados de pedidos
- Características del sistema

## 📁 Estructura del Proyecto

```
src/
├── config/          # Configuración de la tienda
├── context/         # Contextos de React (Store, Cart, Auth)
├── hooks/           # Hooks personalizados
├── components/      # Componentes reutilizables
├── pages/           # Páginas de la aplicación
├── services/        # Servicios y APIs
├── utils/           # Utilidades
└── styles/          # Estilos globales
```

## 🎨 Personalización

El sistema aplica automáticamente los colores y estilos definidos en `store.config.js` mediante variables CSS dinámicas. Los cambios se reflejan en toda la aplicación sin necesidad de modificar código.

