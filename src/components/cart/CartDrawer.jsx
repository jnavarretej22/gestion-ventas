import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';

/**
 * Componente CartDrawer - Drawer lateral para el carrito de compras
 * Se abre desde la derecha con animación slide-in
 */
const CartDrawer = ({ isOpen, onClose }) => {
  const { labels, business } = useStore();
  const { items, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();

  // Prevenir scroll del body cuando el drawer está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = getTotalPrice();
  const shipping = subtotal >= business.freeShippingMin ? 0 : business.shippingCost;
  const tax = (subtotal + shipping) * (business.taxRate / 100);
  const total = subtotal + shipping + tax;

  const formatPrice = (price) => {
    return `${business.currencySymbol}${price.toFixed(2)}`;
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full md:max-w-md bg-surface shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <ShoppingBag size={24} className="text-primary" />
              <h2 id="cart-drawer-title" className="text-xl font-bold text-text">
                {labels.cart}
              </h2>
              {items.length > 0 && (
                <span className="bg-primary text-white text-xs font-bold rounded-full px-2 py-1">
                  {items.length}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 text-text-light hover:text-text hover:bg-background rounded-lg transition-colors"
              aria-label="Cerrar carrito"
            >
              <X size={24} />
            </button>
          </div>

          {/* Contenido */}
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <EmptyState
                icon={<ShoppingBag size={64} className="text-text-light opacity-30" />}
                title={labels.cartEmpty || 'Tu carrito está vacío'}
                description="Agrega productos para comenzar a comprar"
                action={{
                  label: 'Ver productos',
                  onClick: () => {
                    onClose();
                    window.location.href = '/productos';
                  },
                }}
              />
            ) : (
              <div className="p-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-background rounded-lg border border-border"
                  >
                    {/* Imagen */}
                    <div className="flex-shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-border rounded-lg flex items-center justify-center">
                          <ShoppingBag size={24} className="text-text-light" />
                        </div>
                      )}
                    </div>

                    {/* Información */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text truncate">{item.name}</h3>
                      {item.description && (
                        <p className="text-sm text-text-light line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      )}
                      <p className="text-lg font-bold text-primary mt-2">
                        {formatPrice(item.price)}
                      </p>

                      {/* Controles de cantidad */}
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 rounded-lg border border-border hover:bg-background transition-colors"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="text-sm font-medium text-text w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 rounded-lg border border-border hover:bg-background transition-colors"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-auto p-1 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          aria-label="Eliminar producto"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer con resumen */}
          {items.length > 0 && (
            <div className="border-t border-border bg-background p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-light">{labels.subtotal}:</span>
                  <span className="text-text font-medium">{formatPrice(subtotal)}</span>
                </div>
                {shipping > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-light">{labels.shipping}:</span>
                    <span className="text-text font-medium">{formatPrice(shipping)}</span>
                  </div>
                )}
                {business.taxRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-light">
                      {business.taxName || labels.tax}:
                    </span>
                    <span className="text-text font-medium">{formatPrice(tax)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                  <span className="text-text">{labels.total}:</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Link to="/checkout" onClick={onClose}>
                  <Button variant="primary" className="w-full" size="lg">
                    {labels.checkout}
                  </Button>
                </Link>
                <Link to="/carrito" onClick={onClose}>
                  <Button variant="outline" className="w-full">
                    {labels.continueShopping || 'Seguir comprando'}
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;

