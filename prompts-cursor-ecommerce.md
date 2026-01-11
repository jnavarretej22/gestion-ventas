# Prompts para Cursor - Sistema E-Commerce White-Label

## Instrucciones de Uso

Copia y pega cada prompt en Cursor **en orden**. Espera que termine de generar antes de pasar al siguiente. Esto asegura que el código sea coherente y funcional.

---

## PROMPT 1: Estructura Base del Proyecto

```
Crea un proyecto React con Vite para un sistema e-commerce white-label completamente configurable. El sistema debe servir para cualquier tipo de negocio (ferretería, ropa, electrónica, etc.) cambiando solo un archivo de configuración.

ESTRUCTURA DE CARPETAS:
```
src/
├── config/
│   └── store.config.js          # ARCHIVO PRINCIPAL DE CONFIGURACIÓN
├── context/
│   ├── StoreContext.jsx         # Contexto de configuración global
│   ├── CartContext.jsx          # Contexto del carrito
│   └── AuthContext.jsx          # Contexto de autenticación
├── hooks/
│   ├── useStore.js
│   ├── useCart.js
│   └── useAuth.js
├── components/
│   ├── ui/                      # Componentes reutilizables
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   ├── Badge.jsx
│   │   ├── Table.jsx
│   │   └── ImageUploader.jsx
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Sidebar.jsx
│   │   └── AdminLayout.jsx
│   ├── products/
│   │   ├── ProductCard.jsx
│   │   ├── ProductGrid.jsx
│   │   ├── ProductDetail.jsx
│   │   └── ProductForm.jsx
│   ├── cart/
│   │   ├── CartItem.jsx
│   │   ├── CartDrawer.jsx
│   │   └── CartSummary.jsx
│   └── admin/
│       ├── StatsCard.jsx
│       ├── OrdersTable.jsx
│       └── SalesChart.jsx
├── pages/
│   ├── public/
│   │   ├── Home.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   └── Login.jsx
│   └── admin/
│       ├── Dashboard.jsx
│       ├── ProductsManager.jsx
│       ├── CategoriesManager.jsx
│       ├── OrdersManager.jsx
│       ├── SalesManager.jsx
│       ├── PurchasesManager.jsx
│       ├── InventoryManager.jsx
│       └── SettingsManager.jsx
├── services/
│   ├── storage.js               # LocalStorage/API abstraction
│   ├── products.service.js
│   ├── orders.service.js
│   └── sales.service.js
├── utils/
│   ├── formatters.js
│   └── validators.js
├── data/
│   └── initialData.js           # Datos de ejemplo
├── styles/
│   └── theme.css                # Variables CSS dinámicas
├── App.jsx
└── main.jsx
```

ARCHIVO store.config.js DEBE INCLUIR:
```javascript
export const storeConfig = {
  // === IDENTIDAD DE LA TIENDA ===
  store: {
    name: "Mi Tienda",
    slogan: "Tu slogan aquí",
    description: "Descripción del negocio",
    logo: "/logo.png",
    favicon: "/favicon.ico",
  },

  // === PALETA DE COLORES ===
  theme: {
    colors: {
      primary: "#2563EB",
      primaryHover: "#1D4ED8",
      secondary: "#64748B", 
      accent: "#10B981",
      danger: "#EF4444",
      warning: "#F59E0B",
      success: "#22C55E",
      background: "#F8FAFC",
      surface: "#FFFFFF",
      text: "#1E293B",
      textLight: "#64748B",
      border: "#E2E8F0",
    },
    borderRadius: "8px",
    fontFamily: "'Inter', sans-serif",
  },

  // === INFORMACIÓN DE CONTACTO ===
  contact: {
    phone: "+593 99 999 9999",
    whatsapp: "593999999999",
    email: "contacto@mitienda.com",
    address: "Dirección de la tienda",
    city: "Ciudad",
    country: "Ecuador",
    schedule: "Lun-Sáb: 8:00 - 18:00",
  },

  // === REDES SOCIALES ===
  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: "",
  },

  // === CONFIGURACIÓN DEL NEGOCIO ===
  business: {
    currency: "USD",
    currencySymbol: "$",
    taxRate: 12,
    taxName: "IVA",
    minOrder: 0,
    freeShippingMin: 50,
    shippingCost: 3.50,
  },

  // === TEXTOS PERSONALIZABLES (LABELS) ===
  labels: {
    // Navegación
    home: "Inicio",
    products: "Productos",
    categories: "Categorías",
    offers: "Ofertas",
    about: "Nosotros",
    contact: "Contacto",
    
    // Productos
    addToCart: "Agregar al carrito",
    buyNow: "Comprar ahora",
    outOfStock: "Agotado",
    inStock: "Disponible",
    price: "Precio",
    quantity: "Cantidad",
    description: "Descripción",
    features: "Características",
    
    // Carrito
    cart: "Carrito",
    cartEmpty: "Tu carrito está vacío",
    subtotal: "Subtotal",
    shipping: "Envío",
    tax: "Impuesto",
    total: "Total",
    checkout: "Finalizar compra",
    continueShopping: "Seguir comprando",
    
    // Checkout
    orderSummary: "Resumen del pedido",
    shippingInfo: "Información de envío",
    paymentMethod: "Método de pago",
    placeOrder: "Realizar pedido",
    
    // Admin
    dashboard: "Panel de Control",
    inventory: "Inventario",
    orders: "Pedidos",
    sales: "Ventas",
    purchases: "Compras",
    settings: "Configuración",
    customers: "Clientes",
    reports: "Reportes",
  },

  // === MÉTODOS DE PAGO ===
  paymentMethods: [
    { id: "cash", name: "Efectivo contra entrega", icon: "💵", enabled: true },
    { id: "transfer", name: "Transferencia bancaria", icon: "🏦", enabled: true },
    { id: "card", name: "Tarjeta de crédito/débito", icon: "💳", enabled: false },
  ],

  // === ESTADOS DE PEDIDOS ===
  orderStatuses: [
    { id: "pending", name: "Pendiente", color: "#F59E0B" },
    { id: "confirmed", name: "Confirmado", color: "#3B82F6" },
    { id: "preparing", name: "Preparando", color: "#8B5CF6" },
    { id: "shipped", name: "Enviado", color: "#06B6D4" },
    { id: "delivered", name: "Entregado", color: "#22C55E" },
    { id: "cancelled", name: "Cancelado", color: "#EF4444" },
  ],

  // === CARACTERÍSTICAS DEL SISTEMA ===
  features: {
    enableOffers: true,
    enableReviews: false,
    enableWishlist: false,
    enableComparisons: false,
    enableWhatsappButton: true,
    enableNewsletters: false,
    maxImagesPerProduct: 4,
  },
};
```

Instala las dependencias necesarias: react-router-dom, lucide-react, recharts.

Crea el theme.css que lea las variables de storeConfig y las aplique como CSS custom properties en :root.

Genera el StoreContext que provea la configuración a toda la aplicación y aplique los colores dinámicamente.

Solo genera la estructura base, los contextos y el archivo de configuración en este paso.
```

---

## PROMPT 2: Componentes UI Base

```
Ahora crea los componentes UI reutilizables en src/components/ui/. Todos deben leer los colores y estilos desde el StoreContext para que sean completamente personalizables.

COMPONENTES A CREAR:

1. Button.jsx
- Variantes: primary, secondary, outline, danger, success, ghost
- Tamaños: sm, md, lg
- Estados: loading, disabled
- Debe usar los colores del theme

2. Card.jsx
- Props: title, subtitle, children, footer, hoverable, onClick
- Bordes y sombras configurables

3. Input.jsx
- Tipos: text, email, password, number, textarea, select
- Props: label, error, helperText, icon, required
- Estados de validación visual

4. Modal.jsx
- Props: isOpen, onClose, title, size (sm, md, lg, xl, full)
- Animación de entrada/salida
- Cerrar con ESC y click fuera

5. Badge.jsx
- Variantes basadas en colores del theme
- Props: variant, size, dot

6. Table.jsx
- Props: columns, data, onRowClick, loading, emptyMessage
- Soporte para ordenamiento
- Responsive (cards en móvil)

7. ImageUploader.jsx
- Subir múltiples imágenes (máximo según config)
- Preview de imágenes
- Drag and drop
- Reordenar imágenes
- Eliminar imágenes
- Convierte a base64 para almacenamiento

8. Tabs.jsx
- Props: tabs (array con label e content), defaultTab

9. Dropdown.jsx
- Props: trigger, items, align

10. Alert.jsx
- Variantes: info, success, warning, error
- Dismissible

11. Spinner.jsx
- Tamaños: sm, md, lg
- Color basado en theme

12. EmptyState.jsx
- Props: icon, title, description, action

Todos los componentes deben:
- Usar Tailwind CSS para estilos base
- Aplicar colores dinámicos desde storeConfig via CSS variables
- Ser totalmente accesibles (a11y)
- Tener PropTypes o comentarios de las props esperadas
```

---

## PROMPT 3: Layout y Navegación

```
Crea los componentes de layout en src/components/layout/:

1. Navbar.jsx (TIENDA PÚBLICA)
- Logo dinámico desde config
- Menú de navegación con labels desde config
- Buscador de productos
- Icono de carrito con contador de items
- Botón de login/perfil
- Responsive: hamburger menu en móvil
- Sticky en scroll

2. Footer.jsx
- Logo y descripción de la tienda
- Links de navegación
- Información de contacto desde config
- Redes sociales desde config (solo mostrar las que tengan URL)
- Métodos de pago aceptados
- Copyright con año dinámico y nombre de tienda

3. Sidebar.jsx (PANEL ADMIN)
- Logo de la tienda
- Navegación del admin:
  - Dashboard (icono LayoutDashboard)
  - Productos (icono Package)
  - Categorías (icono FolderTree)
  - Pedidos (icono ShoppingBag)
  - Ventas (icono TrendingUp)
  - Compras (icono ShoppingCart)
  - Inventario (icono Warehouse)
  - Configuración (icono Settings)
- Indicador de página activa
- Colapsable en móvil
- Contador de pedidos pendientes

4. AdminLayout.jsx
- Wrapper que incluye Sidebar
- Header con título de página actual
- Breadcrumbs
- Área de contenido principal
- Responsive

5. PublicLayout.jsx
- Wrapper con Navbar y Footer
- Área de contenido principal

También crea:

6. CartDrawer.jsx
- Drawer lateral que se abre desde la derecha
- Lista de productos en carrito
- Cantidad editable
- Eliminar productos
- Subtotal
- Botones: seguir comprando, ir al carrito, checkout
- Animación slide-in

Usa los iconos de lucide-react.
El CartDrawer debe conectarse al CartContext.
```

---

## PROMPT 4: Contextos y Servicios

```
Crea los contextos y servicios para manejar el estado de la aplicación:

1. src/context/CartContext.jsx
- Estado: items, isOpen (drawer)
- Funciones:
  - addToCart(product, quantity)
  - removeFromCart(productId)
  - updateQuantity(productId, quantity)
  - clearCart()
  - toggleCartDrawer()
  - getCartTotal()
  - getCartCount()
  - getCartWithTax() // calcula impuesto según config
- Persistir carrito en localStorage

2. src/context/AuthContext.jsx
- Estado: user, isAuthenticated, isAdmin
- Funciones:
  - login(email, password)
  - logout()
  - register(userData)
- Usuario admin por defecto: admin@admin.com / admin123
- Persistir sesión en localStorage

3. src/services/storage.js
- Abstracción de localStorage con prefijo único
- Funciones:
  - get(key)
  - set(key, value)
  - remove(key)
  - clear()
  - getAll(prefix) // para obtener todos los productos, pedidos, etc.
  - generateId() // genera IDs únicos

4. src/services/products.service.js
- getAll()
- getById(id)
- getByCategory(categoryId)
- getOffers()
- search(query)
- create(product)
- update(id, product)
- delete(id)
- toggleOffer(id)
- updateStock(id, quantity)

5. src/services/categories.service.js
- getAll()
- getById(id)
- create(category)
- update(id, category)
- delete(id)
- getWithProductCount()

6. src/services/orders.service.js
- getAll()
- getById(id)
- getByStatus(status)
- getByCustomer(customerId)
- create(order)
- updateStatus(id, status)
- markAsDelivered(id) // esto debe crear automáticamente una venta

7. src/services/sales.service.js
- getAll()
- getById(id)
- getByDateRange(startDate, endDate)
- create(sale) // se llama automáticamente cuando un pedido se marca entregado
- getStats() // totales, promedios, etc.
- getDailySales(days)

8. src/services/purchases.service.js
- getAll()
- getById(id)
- create(purchase) // debe actualizar stock de productos
- getByDateRange(startDate, endDate)

9. src/services/stats.service.js
- getDashboardStats() // retorna:
  - totalProducts
  - totalCategories
  - totalOrders
  - pendingOrders
  - totalSales
  - totalRevenue
  - totalProfit
  - lowStockProducts
  - topSellingProducts
  - recentOrders
  - salesByDay (últimos 7 días)
  - salesByCategory

10. src/data/initialData.js
- Categorías de ejemplo (5 categorías genéricas)
- Productos de ejemplo (10 productos con imágenes placeholder de https://placehold.co)
- Función initializeData() que carga datos si no existen

Asegúrate de que cuando un pedido se marca como "delivered", automáticamente se cree un registro en ventas con la ganancia calculada (precio_venta - precio_compra de cada producto).
```

---

## PROMPT 5: Componentes de Productos

```
Crea los componentes relacionados con productos en src/components/products/:

1. ProductCard.jsx
- Imagen principal (con fallback si no hay imagen)
- Badge de oferta si es_oferta está activo (mostrar descuento)
- Badge de agotado si stock es 0
- Nombre del producto
- Categoría
- Precio (tachado si hay oferta + precio oferta)
- Botón agregar al carrito
- Hover: mostrar segunda imagen si existe
- Click: navegar al detalle

2. ProductGrid.jsx
- Props: products, loading, emptyMessage
- Grid responsive: 1 col móvil, 2 tablet, 3-4 desktop
- Loading skeleton
- Empty state cuando no hay productos

3. ProductDetail.jsx
- Galería de imágenes (hasta 4):
  - Imagen principal grande
  - Thumbnails clickeables
  - Lightbox al hacer click
- Información:
  - Nombre
  - Categoría (link)
  - Precio (con lógica de oferta)
  - Stock disponible
  - Descripción
  - Características (lista)
- Selector de cantidad
- Botones: agregar al carrito, comprar ahora
- Productos relacionados (misma categoría)

4. ProductForm.jsx (ADMIN)
- Formulario completo para crear/editar productos
- Campos:
  - Categoría (select)
  - Nombre
  - Descripción (textarea)
  - Precio de compra
  - Precio de venta
  - Stock inicial
  - Es oferta (switch/toggle)
  - Precio de oferta (visible solo si es oferta)
  - Características (agregar múltiples key-value)
  - Imágenes (ImageUploader, máximo 4)
- Validaciones:
  - Campos requeridos
  - Precio venta > precio compra
  - Precio oferta < precio venta
  - Stock >= 0
- Modo crear y modo editar
- Props: initialData, onSubmit, onCancel

5. ProductFilters.jsx
- Filtrar por categoría
- Filtrar por rango de precio
- Filtrar solo ofertas
- Ordenar por: nombre, precio menor, precio mayor, más recientes
- Búsqueda por texto
- Botón limpiar filtros
```

---

## PROMPT 6: Páginas Públicas

```
Crea las páginas públicas en src/pages/public/:

1. Home.jsx
- Hero section con:
  - Imagen de fondo o gradiente con colores del theme
  - Título: nombre de la tienda
  - Subtítulo: slogan
  - Botón CTA: "Ver productos"
- Sección de categorías destacadas (cards con imagen y nombre)
- Sección de ofertas (si hay productos en oferta)
- Sección de productos destacados/recientes
- Banner de WhatsApp flotante (si está habilitado en config)

2. Products.jsx
- Breadcrumb
- Título de página
- ProductFilters en sidebar (desktop) o modal (móvil)
- ProductGrid con todos los productos
- Paginación si hay muchos productos
- URL params para filtros (para poder compartir links)

3. ProductDetailPage.jsx
- Breadcrumb (Inicio > Categoría > Producto)
- Componente ProductDetail
- Sección de productos relacionados

4. CategoryPage.jsx
- Similar a Products pero filtrado por categoría
- Mostrar nombre y descripción de la categoría
- Productos de esa categoría

5. OffersPage.jsx
- Solo productos con es_oferta = true
- Banner destacado de ofertas

6. Cart.jsx
- Tabla/lista de productos en carrito:
  - Imagen
  - Nombre
  - Precio unitario
  - Selector de cantidad
  - Subtotal por item
  - Botón eliminar
- Resumen:
  - Subtotal
  - Envío (gratis si supera mínimo de config)
  - Impuesto
  - Total
- Botones: vaciar carrito, seguir comprando, ir a checkout
- Empty state si carrito vacío

7. Checkout.jsx
- Resumen del pedido (readonly)
- Formulario de datos del cliente:
  - Nombre completo
  - Teléfono
  - Email
  - Dirección de envío
  - Ciudad
  - Notas adicionales
- Selección de método de pago (desde config)
- Términos y condiciones (checkbox)
- Botón realizar pedido
- Al confirmar:
  - Crear pedido en storage
  - Vaciar carrito
  - Mostrar confirmación con número de pedido
  - Opción de enviar por WhatsApp

8. Login.jsx
- Formulario de login
- Link a registro (si aplica)
- Diseño centrado y limpio

9. OrderConfirmation.jsx
- Mensaje de éxito
- Número de pedido
- Resumen de lo ordenado
- Botón enviar por WhatsApp
- Botón volver al inicio

Todas las páginas deben usar el PublicLayout.
```

---

## PROMPT 7: Dashboard de Admin

```
Crea la página principal del admin en src/pages/admin/Dashboard.jsx:

El dashboard debe mostrar:

1. FILA DE STATS CARDS (4 cards):
- Total Productos (icono Package, color primary)
- Pedidos Pendientes (icono Clock, color warning)
- Ventas del Mes (icono DollarSign, color success)
- Ingresos Totales (icono TrendingUp, color accent)

Cada card debe mostrar:
- Icono
- Valor grande
- Label
- Comparación con periodo anterior (opcional, puede ser placeholder)

2. GRÁFICO DE VENTAS:
- Gráfico de líneas o barras con recharts
- Ventas de los últimos 7 días
- Eje X: días
- Eje Y: monto en dinero
- Tooltip con detalles

3. GRÁFICO DE VENTAS POR CATEGORÍA:
- Gráfico de pastel o dona
- Distribución de ventas por categoría
- Leyenda con porcentajes

4. PEDIDOS RECIENTES:
- Tabla con los últimos 5 pedidos:
  - # Pedido
  - Cliente
  - Fecha
  - Total
  - Estado (badge con color)
  - Acción: ver detalle
- Link a "Ver todos los pedidos"

5. PRODUCTOS CON BAJO STOCK:
- Lista de productos con stock < 10
- Mostrar: nombre, stock actual, botón para editar
- Alerta si hay productos con stock 0

6. TOP PRODUCTOS MÁS VENDIDOS:
- Lista de los 5 productos más vendidos
- Mostrar: imagen, nombre, cantidad vendida

El dashboard debe:
- Usar AdminLayout
- Cargar datos de stats.service.js
- Mostrar loading skeletons mientras carga
- Ser responsive
- Actualizar datos al montar el componente
```

---

## PROMPT 8: Gestión de Productos (Admin)

```
Crea la página de gestión de productos en src/pages/admin/ProductsManager.jsx:

FUNCIONALIDADES:

1. HEADER:
- Título "Productos"
- Contador: "X productos"
- Botón "Nuevo Producto" (abre modal con ProductForm)
- Buscador

2. FILTROS:
- Por categoría (select)
- Por estado de stock (todos, disponibles, agotados)
- Por oferta (todos, en oferta, sin oferta)

3. TABLA DE PRODUCTOS:
Columnas:
- Checkbox (para acciones masivas)
- Imagen (thumbnail)
- Nombre
- Categoría
- Precio compra
- Precio venta
- Stock (badge rojo si < 10)
- Oferta (switch toggle que activa/desactiva)
- Estado (activo/inactivo)
- Acciones: editar, eliminar

4. ACCIONES MASIVAS:
- Eliminar seleccionados
- Activar/desactivar oferta en seleccionados

5. MODAL DE PRODUCTO:
- Usar ProductForm
- Modo crear: formulario vacío
- Modo editar: formulario con datos del producto
- Al guardar: actualizar lista

6. MODAL DE CONFIRMACIÓN:
- Para eliminar productos
- Mensaje claro de advertencia

7. FUNCIONALIDAD DEL SWITCH DE OFERTA:
- Al activar: si no tiene precio_oferta, pedir que lo ingrese
- Al desactivar: solo desactiva es_oferta
- Cambio inmediato en la lista

8. PAGINACIÓN:
- 10 productos por página
- Navegación de páginas

El switch de oferta es CLAVE: al activarlo, el producto aparece automáticamente en la sección de ofertas de la tienda pública.
```

---

## PROMPT 9: Gestión de Categorías (Admin)

```
Crea la página de gestión de categorías en src/pages/admin/CategoriesManager.jsx:

1. HEADER:
- Título "Categorías"
- Botón "Nueva Categoría"

2. GRID DE CATEGORÍAS:
Cada card de categoría muestra:
- Imagen de la categoría
- Nombre
- Descripción (truncada)
- Contador de productos en esa categoría
- Botones: editar, eliminar

3. MODAL DE CATEGORÍA (crear/editar):
Campos:
- Nombre (requerido)
- Descripción
- Imagen (ImageUploader, solo 1 imagen)
- Estado (activo/inactivo)

4. VALIDACIONES:
- No permitir eliminar categoría con productos
- Mostrar advertencia si se intenta

5. EMPTY STATE:
- Cuando no hay categorías
- Ilustración + mensaje + botón crear
```

---

## PROMPT 10: Gestión de Pedidos (Admin)

```
Crea la página de gestión de pedidos en src/pages/admin/OrdersManager.jsx:

1. HEADER:
- Título "Pedidos"
- Filtro por estado (tabs o select)
- Buscador (por número de pedido o cliente)
- Filtro por fecha (rango)

2. TABLA DE PEDIDOS:
Columnas:
- # Pedido
- Fecha
- Cliente (nombre)
- Teléfono
- Items (cantidad de productos)
- Total
- Estado (badge con color según config)
- Acciones

3. ACCIONES POR PEDIDO:
- Ver detalle (abre modal)
- Cambiar estado (dropdown con estados de config)
- Contactar por WhatsApp

4. MODAL DE DETALLE DE PEDIDO:
- Información del pedido:
  - Número
  - Fecha y hora
  - Estado actual
- Información del cliente:
  - Nombre
  - Teléfono
  - Email
  - Dirección
  - Notas
- Productos del pedido:
  - Tabla con imagen, nombre, cantidad, precio, subtotal
- Resumen financiero:
  - Subtotal
  - Envío
  - Impuesto
  - Total
- Método de pago seleccionado
- Historial de estados (timeline)
- Botón cambiar estado
- Botón imprimir/exportar

5. CAMBIO DE ESTADO - LÓGICA ESPECIAL:
Cuando el estado cambia a "delivered" (Entregado):
- Mostrar confirmación: "¿Marcar como entregado? Esto registrará una venta automáticamente"
- Al confirmar:
  - Actualizar estado del pedido
  - Crear registro en ventas con:
    - Referencia al pedido
    - Fecha de venta
    - Total
    - Ganancia (calculada de precio_venta - precio_compra de cada item)
  - Mostrar toast de éxito

6. INDICADORES:
- Badge con contador de pedidos pendientes en el sidebar
- Resaltar pedidos pendientes en la tabla
```

---

## PROMPT 11: Gestión de Ventas (Admin)

```
Crea la página de gestión de ventas en src/pages/admin/SalesManager.jsx:

Las ventas se crean AUTOMÁTICAMENTE cuando un pedido se marca como entregado. Esta página es solo para visualización y reportes.

1. HEADER:
- Título "Ventas"
- Rango de fechas (selector)
- Botón exportar (CSV)

2. STATS CARDS (fila superior):
- Total de ventas (cantidad)
- Ingresos totales (suma de totales)
- Ganancia total (suma de ganancias)
- Ticket promedio

3. GRÁFICO:
- Ventas por día en el rango seleccionado
- Línea de ingresos y línea de ganancia

4. TABLA DE VENTAS:
Columnas:
- # Venta
- # Pedido (link al pedido)
- Fecha
- Cliente
- Total
- Costo
- Ganancia
- Acciones: ver detalle

5. MODAL DE DETALLE:
- Información completa de la venta
- Productos vendidos con desglose de ganancia por producto
- Referencia al pedido original

6. FILTROS:
- Por fecha
- Por rango de monto

7. TOTALES AL PIE:
- Suma de la página actual
- Suma total del período
```

---

## PROMPT 12: Gestión de Compras e Inventario (Admin)

```
Crea las páginas de compras e inventario:

### src/pages/admin/PurchasesManager.jsx

Las compras son para registrar cuando el negocio compra mercadería a proveedores.

1. HEADER:
- Título "Compras"
- Botón "Nueva Compra"

2. TABLA DE COMPRAS:
- # Compra
- Fecha
- Proveedor
- Items
- Total
- Acciones: ver, eliminar

3. MODAL NUEVA COMPRA:
- Fecha
- Proveedor (texto)
- Observaciones
- Lista de productos:
  - Selector de producto (autocomplete)
  - Cantidad
  - Precio unitario de compra
  - Subtotal
  - Botón agregar otro producto
  - Botón eliminar producto
- Total calculado
- Al guardar:
  - Crear registro de compra
  - ACTUALIZAR STOCK de cada producto (sumar cantidad)
  - Actualizar precio_compra del producto si cambió

4. DETALLE DE COMPRA:
- Toda la información
- Lista de productos comprados

---

### src/pages/admin/InventoryManager.jsx

Vista del inventario actual.

1. HEADER:
- Título "Inventario"
- Filtros: categoría, estado de stock
- Buscador

2. TABLA DE INVENTARIO:
- Producto (imagen + nombre)
- SKU/Código (si existe)
- Categoría
- Stock actual
- Stock mínimo (configurable, default 10)
- Precio compra
- Precio venta
- Valor en inventario (stock * precio_compra)
- Estado (badge: OK verde, Bajo amarillo, Agotado rojo)
- Acción: ajustar stock

3. MODAL AJUSTAR STOCK:
- Para correcciones manuales
- Tipo: entrada o salida
- Cantidad
- Motivo (devolución, daño, corrección, etc.)
- Al guardar: actualizar stock

4. RESUMEN:
- Total de productos
- Productos con stock bajo
- Productos agotados
- Valor total del inventario

5. ALERTAS:
- Lista de productos que necesitan reposición (stock < mínimo)
```

---

## PROMPT 13: Configuración del Sistema (Admin)

```
Crea la página de configuración en src/pages/admin/SettingsManager.jsx:

Esta página permite editar la configuración de la tienda SIN tocar código.

ORGANIZAR EN TABS:

### TAB 1: Información de la Tienda
- Nombre de la tienda
- Slogan
- Descripción
- Logo (ImageUploader)
- Favicon (ImageUploader)

### TAB 2: Contacto
- Teléfono
- WhatsApp
- Email
- Dirección
- Ciudad
- País
- Horario de atención

### TAB 3: Redes Sociales
- Facebook URL
- Instagram URL
- TikTok URL
- YouTube URL
(Mostrar solo las que tengan valor en la tienda pública)

### TAB 4: Configuración del Negocio
- Moneda (select: USD, EUR, etc.)
- Símbolo de moneda
- Tasa de impuesto (%)
- Nombre del impuesto
- Pedido mínimo
- Monto para envío gratis
- Costo de envío

### TAB 5: Apariencia
- Color primario (color picker)
- Color secundario (color picker)
- Color de acento (color picker)
- Color de fondo
- Vista previa en vivo de los colores

### TAB 6: Funcionalidades
- Habilitar ofertas (toggle)
- Habilitar botón WhatsApp (toggle)
- Máximo de imágenes por producto (number)

### TAB 7: Métodos de Pago
- Lista de métodos
- Habilitar/deshabilitar cada uno
- Agregar nuevo método (nombre, icono)

### TAB 8: Estados de Pedido
- Lista de estados
- Editar nombre y color de cada uno
- El estado "delivered" no se puede eliminar (es especial)

---

FUNCIONALIDAD:
- Al guardar cada sección, actualizar el storage
- Los cambios deben reflejarse inmediatamente en toda la app
- Botón "Restaurar valores por defecto"
- Validaciones apropiadas

IMPORTANTE: La configuración se debe guardar en localStorage y cargar al iniciar la app, sobreescribiendo los valores por defecto de store.config.js
```

---

## PROMPT 14: Rutas y App Principal

```
Configura el enrutamiento y la aplicación principal:

### src/App.jsx

Configurar React Router con las siguientes rutas:

RUTAS PÚBLICAS (usar PublicLayout):
- / → Home
- /productos → Products
- /productos/:id → ProductDetailPage
- /categoria/:id → CategoryPage
- /ofertas → OffersPage
- /carrito → Cart
- /checkout → Checkout
- /pedido-confirmado/:id → OrderConfirmation
- /login → Login

RUTAS DE ADMIN (usar AdminLayout, protegidas):
- /admin → Dashboard
- /admin/productos → ProductsManager
- /admin/categorias → CategoriesManager
- /admin/pedidos → OrdersManager
- /admin/ventas → SalesManager
- /admin/compras → PurchasesManager
- /admin/inventario → InventoryManager
- /admin/configuracion → SettingsManager

PROTECCIÓN DE RUTAS:
- Crear componente PrivateRoute
- Si no está autenticado como admin, redirigir a /login
- Guardar la ruta intentada para redirigir después del login

PROVIDERS:
Envolver la app con los providers en este orden:
1. StoreProvider (configuración)
2. AuthProvider
3. CartProvider

INICIALIZACIÓN:
- Al cargar la app, ejecutar initializeData() para cargar datos de ejemplo si no existen
- Cargar configuración guardada del localStorage

### src/main.jsx

- Importar estilos globales
- Importar fuente Inter de Google Fonts
- Renderizar App con StrictMode
```

---

## PROMPT 15: Estilos Globales y Responsive

```
Crea los estilos globales y asegura que todo sea responsive:

### src/styles/theme.css

```css
/* Variables CSS dinámicas - se actualizan desde StoreContext */
:root {
  --color-primary: #2563EB;
  --color-primary-hover: #1D4ED8;
  --color-secondary: #64748B;
  --color-accent: #10B981;
  --color-danger: #EF4444;
  --color-warning: #F59E0B;
  --color-success: #22C55E;
  --color-background: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-text: #1E293B;
  --color-text-light: #64748B;
  --color-border: #E2E8F0;
  --border-radius: 8px;
  --font-family: 'Inter', sans-serif;
}

/* Reset y base */
/* Scrollbar personalizada */
/* Animaciones */
/* Utilidades */
```

### src/index.css

Configurar Tailwind con:
- @tailwind base
- @tailwind components
- @tailwind utilities
- Extender tema de Tailwind para usar las CSS variables

### Responsive Breakpoints:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

ASEGURAR QUE:
1. Navbar colapse a hamburger en móvil
2. Sidebar de admin sea drawer en móvil
3. ProductGrid sea 1 columna en móvil, 2 en tablet, 3-4 en desktop
4. Tablas se conviertan en cards en móvil
5. Modales sean fullscreen en móvil
6. Formularios sean de una columna en móvil
7. El carrito drawer funcione bien en móvil

También crear:
- Toast/Notification component para feedback
- Loading overlay para operaciones async
- 404 page
```

---

## PROMPT 16: Revisión Final y Correcciones

```
Revisa todo el proyecto y asegúrate de que:

1. FUNCIONALIDAD COMPLETA:
- [ ] Registro de categorías funciona
- [ ] CRUD de productos funciona
- [ ] Subida de hasta 4 imágenes por producto funciona
- [ ] Toggle de oferta funciona y se refleja en la tienda
- [ ] Carrito: agregar, editar cantidad, eliminar funciona
- [ ] Checkout crea pedido correctamente
- [ ] Cambiar estado de pedido funciona
- [ ] Marcar como entregado crea venta automáticamente
- [ ] Registro de compras actualiza stock
- [ ] Configuración se guarda y aplica

2. FLUJO DE DATOS:
- Producto nuevo → aparece en tienda
- Producto en oferta → aparece en sección ofertas
- Pedido nuevo → aparece en admin
- Pedido entregado → crea venta → suma a estadísticas
- Compra registrada → aumenta stock

3. CONFIGURABILIDAD:
- Cambiar colores en config → toda la app cambia
- Cambiar nombre/logo → se refleja en toda la app
- Cambiar labels → textos cambian

4. UX/UI:
- Loading states en todas las operaciones async
- Empty states cuando no hay datos
- Confirmaciones antes de eliminar
- Toast de éxito/error en operaciones
- Validación de formularios

5. ERRORES COMUNES A CORREGIR:
- Keys únicas en listas de React
- useEffect dependencies correctas
- Manejo de estados de carga
- Prevenir doble submit en formularios
- Manejo de errores en operaciones

Si encuentras algún error o falta algo, corrígelo.
```

---

## PROMPT EXTRA: Datos de Ejemplo Realistas

```
Actualiza src/data/initialData.js con datos de ejemplo más realistas para una ferretería:

CATEGORÍAS:
1. Herramientas Manuales
2. Herramientas Eléctricas
3. Materiales de Construcción
4. Pinturas y Acabados
5. Plomería
6. Electricidad
7. Cerrajería
8. Jardín

PRODUCTOS (al menos 3 por categoría):
Incluir productos reales como:
- Martillo, destornilladores, llaves
- Taladro, amoladora, sierra
- Cemento, bloques, varillas
- Pintura, brochas, rodillos
- Tuberías, llaves de paso
- Cables, interruptores, focos
- Candados, cerraduras
- Mangueras, rastrillos

Cada producto debe tener:
- Nombre realista
- Descripción detallada
- Precio compra y venta coherentes
- Stock variado
- 2-4 características
- Imágenes placeholder de https://placehold.co con tamaño 400x400

Incluir algunos productos como oferta para que la sección de ofertas tenga contenido.
```

---

## Notas Importantes

1. **Ejecuta los prompts en orden** - Cada uno depende del anterior
2. **Espera a que termine** - No interrumpas la generación
3. **Prueba cada sección** - Verifica que funcione antes de continuar
4. **Si hay errores** - Copia el error y pide a Cursor que lo corrija
5. **Personalización** - Una vez terminado, solo edita `store.config.js` para cambiar de negocio

## Cambiar de Ferretería a Otro Negocio

Una vez completado, para convertirlo en tienda de ropa solo necesitas:

1. Editar `store.config.js`:
   - Cambiar nombre, slogan, colores
   - Cambiar labels si necesitas (ej: "Tallas" en vez de "Características")
   
2. Editar `initialData.js`:
   - Nuevas categorías (Hombre, Mujer, Niños, Accesorios)
   - Nuevos productos

3. Cambiar logo e imágenes

¡Listo! Misma plataforma, nuevo negocio.


Inicia sesión como admin (admin@admin.com / admin123)
