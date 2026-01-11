import { Link } from 'react-router-dom';
import { ChevronRight, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';

/**
 * Página Cart - Carrito de compras
 */
const Cart = () => {
  const { labels, business } = useStore();
  const { items, updateQuantity, removeFromCart, clearCart, getCartWithTax } = useCart();

  const formatPrice = (price) => {
    return `${business.currencySymbol}${price.toFixed(2)}`;
  };

  const cartSummary = getCartWithTax();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              {labels.home}
            </Link>
            <ChevronRight size={16} />
            <span className="text-text">{labels.cart}</span>
          </nav>

          <EmptyState
            icon={<ShoppingBag size={64} className="text-text-light opacity-30" />}
            title={labels.cartEmpty}
            description="Agrega productos a tu carrito para comenzar a comprar"
            action={{
              label: 'Ver productos',
              onClick: () => (window.location.href = '/productos'),
            }}
          />
        </div>
    );
  }

  return (
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
          <Link to="/" className="hover:text-primary transition-colors">
            {labels.home}
          </Link>
          <ChevronRight size={16} />
          <span className="text-text">{labels.cart}</span>
        </nav>

        <h1 className="text-3xl font-bold text-text mb-8">{labels.cart}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => {
              // Crear una clave única para cada item considerando variantes
              const itemKey = item.selectedVariants
                ? `${item.id}-${JSON.stringify(item.selectedVariants)}`
                : `${item.id}-${index}`;
              
              return (
              <div
                key={itemKey}
                className="bg-surface border border-border rounded-lg p-4 flex gap-4"
              >
                {/* Imagen */}
                <div className="flex-shrink-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-background rounded-lg flex items-center justify-center">
                      <ShoppingBag size={32} className="text-text-light" />
                    </div>
                  )}
                </div>

                {/* Información */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text mb-1">{item.name}</h3>
                  {/* Mostrar variantes seleccionadas */}
                  {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {Object.entries(item.selectedVariants).map(([variantName, option]) => (
                        <span
                          key={variantName}
                          className="inline-flex items-center px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded"
                        >
                          {variantName}: {option}
                        </span>
                      ))}
                    </div>
                  )}
                  {item.description && (
                    <p className="text-sm text-text-light line-clamp-2 mb-2">
                      {item.description}
                    </p>
                  )}
                  <p className="text-lg font-bold text-primary mb-3">
                    {formatPrice(item.price)}
                  </p>

                  {/* Controles de cantidad */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        // Para items con variantes, necesitamos usar una clave única
                        const itemId = item.selectedVariants
                          ? `${item.id}-${JSON.stringify(item.selectedVariants)}`
                          : item.id;
                        updateQuantity(itemId, item.quantity - 1, item.selectedVariants);
                      }}
                      className="p-1 rounded-lg border border-border hover:bg-background transition-colors"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-sm font-medium text-text w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => {
                        const itemId = item.selectedVariants
                          ? `${item.id}-${JSON.stringify(item.selectedVariants)}`
                          : item.id;
                        updateQuantity(itemId, item.quantity + 1, item.selectedVariants);
                      }}
                      className="p-1 rounded-lg border border-border hover:bg-background transition-colors"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus size={16} />
                    </button>
                    <span className="text-sm text-text-light ml-4">
                      Subtotal: <strong className="text-text">{formatPrice(item.price * item.quantity)}</strong>
                    </span>
                  </div>
                </div>

                {/* Botón eliminar */}
                <button
                  onClick={() => removeFromCart(item.id, item.selectedVariants)}
                  className="flex-shrink-0 p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                  aria-label="Eliminar producto"
                >
                  <Trash2 size={20} />
                </button>
              </div>
              );
            })}

            {/* Botón vaciar carrito */}
            <div className="pt-4">
              <Button
                variant="outline"
                onClick={clearCart}
                className="text-danger border-danger hover:bg-danger/10"
              >
                Vaciar carrito
              </Button>
            </div>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div className="bg-surface border border-border rounded-lg p-6 sticky top-24">
              <h2 className="text-xl font-bold text-text mb-4">
                {labels.orderSummary || 'Resumen del pedido'}
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-text-light">{labels.subtotal}:</span>
                  <span className="text-text font-medium">
                    {formatPrice(cartSummary.subtotal)}
                  </span>
                </div>

                {cartSummary.shipping > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-light">{labels.shipping}:</span>
                    <span className="text-text font-medium">
                      {formatPrice(cartSummary.shipping)}
                    </span>
                  </div>
                )}

                {business.taxRate > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-light">
                      {business.taxName || labels.tax}:
                    </span>
                    <span className="text-text font-medium">
                      {formatPrice(cartSummary.tax)}
                    </span>
                  </div>
                )}

                <div className="border-t border-border pt-3 mt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-text">{labels.total}:</span>
                    <span className="text-primary">
                      {formatPrice(cartSummary.total)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Link to="/checkout">
                  <Button variant="primary" className="w-full" size="lg">
                    {labels.checkout}
                  </Button>
                </Link>
                <Link to="/productos">
                  <Button variant="outline" className="w-full">
                    {labels.continueShopping}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default Cart;

