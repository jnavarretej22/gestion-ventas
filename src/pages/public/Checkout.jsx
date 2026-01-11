import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../components/ui/ToastContainer';
import { ordersService } from '../../services/orders.service';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';

/**
 * Página Checkout - Proceso de compra
 */
const Checkout = () => {
  const { labels, business, paymentMethods } = useStore();
  const { items, getCartWithTax, clearCart } = useCart();
  const { error: showError } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    notes: '',
    paymentMethod: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cartSummary = getCartWithTax();
  const enabledPaymentMethods = paymentMethods.filter((pm) => pm.enabled);

  const formatPrice = (price) => {
    return `${business.currencySymbol}${price.toFixed(2)}`;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'El nombre es requerido';
    if (!formData.phone.trim()) newErrors.phone = 'El teléfono es requerido';
    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }
    if (!formData.address.trim()) newErrors.address = 'La dirección es requerida';
    if (!formData.city.trim()) newErrors.city = 'La ciudad es requerida';
    if (!formData.paymentMethod) newErrors.paymentMethod = 'Selecciona un método de pago';
    if (!formData.acceptTerms) newErrors.acceptTerms = 'Debes aceptar los términos y condiciones';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Crear pedido
      const order = ordersService.create({
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        customerAddress: formData.address,
        customerCity: formData.city,
        items: items.map((item) => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          costPrice: item.costPrice || 0,
          quantity: item.quantity,
          selectedVariants: item.selectedVariants || undefined,
        })),
        subtotal: cartSummary.subtotal,
        shipping: cartSummary.shipping,
        tax: cartSummary.tax,
        total: cartSummary.total,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        status: 'pending',
      });

      // Vaciar carrito
      clearCart();

      // Redirigir a confirmación
      navigate(`/pedido-confirmado/${order.id}`);
    } catch (err) {
      console.error('Error al crear pedido:', err);
      showError('Hubo un error al procesar tu pedido. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
          <Alert variant="warning" title="Carrito vacío">
            No hay productos en tu carrito. Agrega productos antes de continuar.
          </Alert>
          <Link to="/productos" className="mt-4 inline-block">
            <Button variant="primary">Ver productos</Button>
          </Link>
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
          <Link to="/carrito" className="hover:text-primary transition-colors">
            {labels.cart}
          </Link>
          <ChevronRight size={16} />
          <span className="text-text">{labels.checkout}</span>
        </nav>

        <h1 className="text-3xl font-bold text-text mb-8">{labels.checkout}</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulario */}
            <div className="lg:col-span-2 space-y-6">
              {/* Información del cliente */}
              <Card title="Información de contacto">
                <div className="space-y-4">
                  <Input
                    type="text"
                    label="Nombre completo *"
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    error={errors.fullName}
                    required
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      type="tel"
                      label="Teléfono *"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      error={errors.phone}
                      required
                    />
                    <Input
                      type="email"
                      label="Email *"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      error={errors.email}
                      required
                    />
                  </div>
                </div>
              </Card>

              {/* Dirección de envío */}
              <Card title={labels.shippingInfo || 'Dirección de envío'}>
                <div className="space-y-4">
                  <Input
                    type="textarea"
                    label="Dirección completa *"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    error={errors.address}
                    required
                    rows={3}
                  />
                  <Input
                    type="text"
                    label="Ciudad *"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    error={errors.city}
                    required
                  />
                  <Input
                    type="textarea"
                    label="Notas adicionales (opcional)"
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    rows={3}
                  />
                </div>
              </Card>

              {/* Método de pago */}
              <Card title={labels.paymentMethod || 'Método de pago'}>
                <div className="space-y-3">
                  {enabledPaymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        formData.paymentMethod === method.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={formData.paymentMethod === method.id}
                        onChange={(e) => handleChange('paymentMethod', e.target.value)}
                        className="text-primary"
                      />
                      <span className="text-2xl">{method.icon}</span>
                      <span className="font-medium text-text">{method.name}</span>
                    </label>
                  ))}
                  {errors.paymentMethod && (
                    <p className="text-sm text-danger">{errors.paymentMethod}</p>
                  )}
                </div>
              </Card>

              {/* Términos y condiciones */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.acceptTerms}
                    onChange={(e) => handleChange('acceptTerms', e.target.checked)}
                    className="mt-1 w-5 h-5 text-primary border-border rounded focus:ring-primary"
                  />
                  <span className="text-sm text-text">
                    Acepto los términos y condiciones de compra *
                  </span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-sm text-danger mt-1">{errors.acceptTerms}</p>
                )}
              </div>
            </div>

            {/* Resumen del pedido */}
            <div className="lg:col-span-1">
              <Card title={labels.orderSummary || 'Resumen del pedido'}>
                {/* Lista de productos */}
                <div className="space-y-3 mb-4 pb-4 border-b border-border">
                  {items.map((item, index) => {
                    const itemKey = item.selectedVariants
                      ? `${item.id}-${JSON.stringify(item.selectedVariants)}`
                      : `${item.id}-${index}`;
                    return (
                      <div key={itemKey} className="flex gap-3 text-sm">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-text">{item.name}</p>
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
                          <p className="text-text-light">
                            {item.quantity} x {formatPrice(item.price)}
                          </p>
                        </div>
                        <p className="font-medium text-text">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                </div>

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

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  size="lg"
                  loading={isSubmitting}
                >
                  {labels.placeOrder || 'Realizar pedido'}
                </Button>
              </Card>
            </div>
          </div>
        </form>
      </div>
  );
};

export default Checkout;

