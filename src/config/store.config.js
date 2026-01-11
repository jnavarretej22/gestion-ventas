/**
 * Configuración principal de la tienda
 * Este archivo contiene toda la configuración personalizable del sistema
 * Modifica estos valores para adaptar la tienda a tu negocio
 */
export const storeConfig = {
  // === IDENTIDAD DE LA TIENDA ===
  store: {
    name: "Boutique Elegante",
    slogan: "Moda y estilo para la mujer moderna",
    description: "Tu tienda de confianza para encontrar las últimas tendencias en moda femenina. Ofrecemos una amplia selección de ropa, accesorios y complementos para que luzcas radiante en cada ocasión.",
    logo: "",
    favicon: "",
  },

  // === PALETA DE COLORES ===
  theme: {
    colors: {
      primary: "#D946EF", // Rosa/Magenta elegante
      primaryHover: "#C026D3",
      secondary: "#A855F7", // Púrpura
      accent: "#EC4899", // Rosa vibrante
      danger: "#EF4444",
      warning: "#F59E0B",
      success: "#22C55E",
      background: "#FDF2F8", // Rosa muy claro
      surface: "#FFFFFF",
      text: "#1F2937",
      textLight: "#6B7280",
      border: "#F3E8FF", // Púrpura muy claro
    },
    borderRadius: "12px",
    fontFamily: "'Inter', sans-serif",
  },

  // === INFORMACIÓN DE CONTACTO ===
  contact: {
    phone: "+593 99 123 4567",
    whatsapp: "593991234567",
    email: "contacto@boutiqueelegante.com",
    address: "Av. Principal 123, Local 45",
    city: "Quito",
    country: "Ecuador",
    schedule: "Lun-Sáb: 9:00 - 20:00, Dom: 10:00 - 18:00",
  },

  // === REDES SOCIALES ===
  social: {
    facebook: "https://facebook.com/boutiqueelegante",
    instagram: "https://instagram.com/boutiqueelegante",
    tiktok: "https://tiktok.com/@boutiqueelegante",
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
    shippingCost: 5.00,
    minStock: 5,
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
    login: "Iniciar sesión",
    
    // Productos
    addToCart: "Agregar al carrito",
    buyNow: "Comprar ahora",
    outOfStock: "Agotado",
    inStock: "Disponible",
    price: "Precio",
    quantity: "Cantidad",
    description: "Descripción",
    features: "Características",
    size: "Talla",
    color: "Color",
    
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
    {
      id: "cash",
      name: "Efectivo contra entrega",
      icon: "💵",
      enabled: true,
    },
    {
      id: "transfer",
      name: "Transferencia bancaria",
      icon: "🏦",
      enabled: true,
    },
    {
      id: "card",
      name: "Tarjeta de crédito/débito",
      icon: "💳",
      enabled: true,
    },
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
