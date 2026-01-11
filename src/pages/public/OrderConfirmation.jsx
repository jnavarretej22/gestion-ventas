import { Link, useParams } from 'react-router-dom';
import { CheckCircle, MessageCircle, Home } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { ordersService } from '../../services/orders.service';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

/**
 * Página OrderConfirmation - Confirmación de pedido
 */
const OrderConfirmation = () => {
  const { id } = useParams();
  const { store, labels, contact, business } = useStore();
  const order = ordersService.getById(id);

  const formatPrice = (price) => {
    return `${business.currencySymbol || '$'}${price.toFixed(2)}`;
  };

  const handleWhatsApp = () => {
    if (!contact.whatsapp) return;

    const message = encodeURIComponent(
      `Hola, acabo de realizar un pedido en ${store.name}.\n\n` +
      `Número de pedido: #${order.id}\n` +
      `Total: ${formatPrice(order.total)}\n\n` +
      `¿Pueden confirmarme el pedido?`
    );
    window.open(
      `https://wa.me/${contact.whatsapp}?text=${message}`,
      '_blank'
    );
  };

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-text mb-4">Pedido no encontrado</h1>
        <Link to="/">
          <Button variant="primary">Volver al inicio</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Mensaje de éxito */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-success/10 rounded-full mb-4">
              <CheckCircle size={48} className="text-success" />
            </div>
            <h1 className="text-4xl font-bold text-text mb-2">
              ¡Pedido confirmado!
            </h1>
            <p className="text-text-light">
              Tu pedido ha sido recibido y será procesado pronto
            </p>
          </div>

          <Card>
            {/* Número de pedido */}
            <div className="text-center mb-6 pb-6 border-b border-border">
              <p className="text-sm text-text-light mb-2">Número de pedido</p>
              <p className="text-3xl font-bold text-primary">#{order.id}</p>
            </div>

            {/* Resumen del pedido */}
            <div className="mb-6">
              <h2 className="font-semibold text-text mb-4">Resumen del pedido</h2>
              <div className="space-y-2 mb-4">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div className="flex-1 min-w-0">
                      <span className="text-text-light">
                        {item.name} x{item.quantity}
                      </span>
                      {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(item.selectedVariants).map(([variantName, option]) => (
                            <span
                              key={variantName}
                              className="text-xs text-text-light"
                            >
                              {variantName}: {option}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-text font-medium ml-4">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-text-light">Subtotal:</span>
                  <span className="text-text">{formatPrice(order.subtotal)}</span>
                </div>
                {order.shipping > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-light">Envío:</span>
                    <span className="text-text">{formatPrice(order.shipping)}</span>
                  </div>
                )}
                {order.tax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-light">Impuesto:</span>
                    <span className="text-text">{formatPrice(order.tax)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                  <span className="text-text">Total:</span>
                  <span className="text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="mb-6 p-4 bg-background rounded-lg">
              <h3 className="font-semibold text-text mb-2">Información de contacto</h3>
              <p className="text-sm text-text-light">{order.customerName}</p>
              <p className="text-sm text-text-light">{order.customerEmail}</p>
              <p className="text-sm text-text-light">{order.customerPhone}</p>
            </div>

            {/* Botones */}
            <div className="space-y-3">
              {contact.whatsapp && (
                <Button
                  variant="success"
                  className="w-full"
                  onClick={handleWhatsApp}
                >
                  <MessageCircle size={20} className="mr-2" />
                  Enviar por WhatsApp
                </Button>
              )}
              <Link to="/">
                <Button variant="primary" className="w-full">
                  <Home size={20} className="mr-2" />
                  Volver al inicio
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
  );
};

export default OrderConfirmation;

