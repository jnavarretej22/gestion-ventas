import { createContext, useContext, useState, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { storage } from '../services/storage';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { business } = useStore();
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Cargar carrito desde localStorage al iniciar
  useEffect(() => {
    const savedCart = storage.get('cart');
    if (savedCart) {
      setItems(savedCart);
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    storage.set('cart', items);
  }, [items]);

  const addToCart = (product, quantity = 1, selectedVariants = {}) => {
    setItems((prevItems) => {
      // Crear una clave única basada en el ID del producto y las variantes seleccionadas
      const variantKey = Object.keys(selectedVariants).length > 0
        ? JSON.stringify(selectedVariants)
        : null;
      
      // Buscar si existe un item con el mismo producto y las mismas variantes
      const existingItem = prevItems.find((item) => {
        if (item.id !== product.id) return false;
        const itemVariantKey = item.selectedVariants
          ? JSON.stringify(item.selectedVariants)
          : null;
        return itemVariantKey === variantKey;
      });
      
      if (existingItem) {
        return prevItems.map((item) => {
          const itemVariantKey = item.selectedVariants
            ? JSON.stringify(item.selectedVariants)
            : null;
          if (item.id === product.id && itemVariantKey === variantKey) {
            return { ...item, quantity: item.quantity + quantity };
          }
          return item;
        });
      }
      
      return [...prevItems, { 
        ...product, 
        quantity,
        selectedVariants: Object.keys(selectedVariants).length > 0 ? selectedVariants : undefined,
      }];
    });
  };

  const removeFromCart = (productId, selectedVariants = null) => {
    setItems((prevItems) => {
      if (selectedVariants) {
        // Si hay variantes, buscar por ID y variantes
        const variantKey = JSON.stringify(selectedVariants);
        return prevItems.filter((item) => {
          if (item.id !== productId) return true;
          const itemVariantKey = item.selectedVariants
            ? JSON.stringify(item.selectedVariants)
            : null;
          return itemVariantKey !== variantKey;
        });
      }
      // Si no hay variantes, buscar solo por ID
      return prevItems.filter((item) => item.id !== productId);
    });
  };

  const updateQuantity = (productId, quantity, selectedVariants = null) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedVariants);
      return;
    }
    
    setItems((prevItems) => {
      if (selectedVariants) {
        // Si hay variantes, buscar por ID y variantes
        const variantKey = JSON.stringify(selectedVariants);
        return prevItems.map((item) => {
          if (item.id !== productId) return item;
          const itemVariantKey = item.selectedVariants
            ? JSON.stringify(item.selectedVariants)
            : null;
          if (itemVariantKey === variantKey) {
            return { ...item, quantity };
          }
          return item;
        });
      }
      // Si no hay variantes, buscar solo por ID
      return prevItems.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
    storage.remove('cart');
  };

  const toggleCartDrawer = () => {
    setIsOpen((prev) => !prev);
  };

  const getCartTotal = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartWithTax = () => {
    const subtotal = getCartTotal();
    const shipping = subtotal >= business.freeShippingMin ? 0 : business.shippingCost;
    const tax = (subtotal + shipping) * (business.taxRate / 100);
    const total = subtotal + shipping + tax;

    return {
      subtotal,
      shipping,
      tax,
      total,
    };
  };

  // Mantener compatibilidad con nombres anteriores
  const getTotalItems = getCartCount;
  const getTotalPrice = getCartTotal;

  const value = {
    items,
    isOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleCartDrawer,
    getCartTotal,
    getCartCount,
    getCartWithTax,
    // Compatibilidad
    getTotalItems,
    getTotalPrice,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return context;
};

