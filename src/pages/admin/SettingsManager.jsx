import { useState, useEffect } from 'react';
import { Save, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { storeConfig } from '../../config/store.config';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import ImageUploader from '../../components/ui/ImageUploader';
import Tabs from '../../components/ui/Tabs';
import Alert from '../../components/ui/Alert';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';

/**
 * Función auxiliar para oscurecer un color hex
 */
const darkenColor = (hex, percent) => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
};

/**
 * Página SettingsManager - Configuración de la tienda (ADMIN)
 */
const SettingsManager = () => {
  const { config, updateConfig, resetConfig } = useStore();
  const [formData, setFormData] = useState(config);
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [newPaymentMethod, setNewPaymentMethod] = useState({
    name: '',
    icon: '',
  });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  useEffect(() => {
    setFormData(config);
  }, [config]);

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    if (errors[`${section}.${field}`]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${section}.${field}`];
        return newErrors;
      });
    }
  };

  const handleNestedChange = (section, subsection, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value,
        },
      },
    }));
  };

  const handleSave = (section) => {
    const sectionData = formData[section];
    updateConfig({ [section]: sectionData });
    setSavedMessage(`${section} guardado correctamente`);
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleReset = () => {
    resetConfig();
    setFormData(storeConfig);
    setIsResetModalOpen(false);
    setSavedMessage('Configuración restaurada a valores por defecto');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleAddPaymentMethod = () => {
    if (!newPaymentMethod.name.trim() || !newPaymentMethod.icon.trim()) {
      alert('El nombre y el icono son requeridos');
      return;
    }

    const newMethod = {
      id: `method_${Date.now()}`,
      name: newPaymentMethod.name.trim(),
      icon: newPaymentMethod.icon.trim(),
      enabled: true,
    };

    const updatedMethods = [...formData.paymentMethods, newMethod];
    setFormData((prev) => ({ ...prev, paymentMethods: updatedMethods }));
    updateConfig({ paymentMethods: updatedMethods });
    setNewPaymentMethod({ name: '', icon: '' });
    setIsPaymentModalOpen(false);
  };

  const handleTogglePaymentMethod = (methodId) => {
    const updatedMethods = formData.paymentMethods.map((method) =>
      method.id === methodId ? { ...method, enabled: !method.enabled } : method
    );
    setFormData((prev) => ({ ...prev, paymentMethods: updatedMethods }));
    updateConfig({ paymentMethods: updatedMethods });
  };

  const handleDeletePaymentMethod = (methodId) => {
    const updatedMethods = formData.paymentMethods.filter(
      (method) => method.id !== methodId
    );
    setFormData((prev) => ({ ...prev, paymentMethods: updatedMethods }));
    updateConfig({ paymentMethods: updatedMethods });
  };

  const handleUpdateOrderStatus = (statusId, field, value) => {
    const updatedStatuses = formData.orderStatuses.map((status) =>
      status.id === statusId ? { ...status, [field]: value } : status
    );
    const newFormData = { ...formData, orderStatuses: updatedStatuses };
    setFormData(newFormData);
    updateConfig({ orderStatuses: updatedStatuses });
  };

  const tabs = [
    {
      id: 'store',
      label: 'Información',
      content: (
        <div className="space-y-6">
          <Input
            type="text"
            label="Nombre de la tienda *"
            value={formData.store.name}
            onChange={(e) => handleChange('store', 'name', e.target.value)}
            required
          />
          <Input
            type="text"
            label="Slogan"
            value={formData.store.slogan}
            onChange={(e) => handleChange('store', 'slogan', e.target.value)}
          />
          <Input
            type="textarea"
            label="Descripción"
            value={formData.store.description}
            onChange={(e) => handleChange('store', 'description', e.target.value)}
            rows={4}
          />
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Logo
            </label>
            <ImageUploader
              images={formData.store.logo ? [formData.store.logo] : []}
              onChange={(images) =>
                handleChange('store', 'logo', images[0] || '')
              }
              maxImages={1}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Favicon
            </label>
            <ImageUploader
              images={formData.store.favicon ? [formData.store.favicon] : []}
              onChange={(images) =>
                handleChange('store', 'favicon', images[0] || '')
              }
              maxImages={1}
            />
          </div>
          <Button
            variant="primary"
            onClick={() => handleSave('store')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Información
          </Button>
        </div>
      ),
    },
    {
      id: 'contact',
      label: 'Contacto',
      content: (
        <div className="space-y-6">
          <Input
            type="tel"
            label="Teléfono"
            value={formData.contact.phone}
            onChange={(e) => handleChange('contact', 'phone', e.target.value)}
          />
          <Input
            type="text"
            label="WhatsApp (número sin +)"
            value={formData.contact.whatsapp}
            onChange={(e) => handleChange('contact', 'whatsapp', e.target.value)}
            helperText="Ejemplo: 593999999999"
          />
          <Input
            type="email"
            label="Email"
            value={formData.contact.email}
            onChange={(e) => handleChange('contact', 'email', e.target.value)}
          />
          <Input
            type="textarea"
            label="Dirección"
            value={formData.contact.address}
            onChange={(e) => handleChange('contact', 'address', e.target.value)}
            rows={2}
          />
          <Input
            type="text"
            label="Ciudad"
            value={formData.contact.city}
            onChange={(e) => handleChange('contact', 'city', e.target.value)}
          />
          <Input
            type="text"
            label="País"
            value={formData.contact.country}
            onChange={(e) => handleChange('contact', 'country', e.target.value)}
          />
          <Input
            type="text"
            label="Horario de atención"
            value={formData.contact.schedule}
            onChange={(e) => handleChange('contact', 'schedule', e.target.value)}
            helperText="Ejemplo: Lun-Sáb: 8:00 - 18:00"
          />
          <Button
            variant="primary"
            onClick={() => handleSave('contact')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Contacto
          </Button>
        </div>
      ),
    },
    {
      id: 'social',
      label: 'Redes Sociales',
      content: (
        <div className="space-y-6">
          <Input
            type="url"
            label="Facebook URL"
            value={formData.social.facebook}
            onChange={(e) => handleChange('social', 'facebook', e.target.value)}
            placeholder="https://facebook.com/tu-pagina"
          />
          <Input
            type="url"
            label="Instagram URL"
            value={formData.social.instagram}
            onChange={(e) => handleChange('social', 'instagram', e.target.value)}
            placeholder="https://instagram.com/tu-cuenta"
          />
          <Input
            type="url"
            label="TikTok URL"
            value={formData.social.tiktok}
            onChange={(e) => handleChange('social', 'tiktok', e.target.value)}
            placeholder="https://tiktok.com/@tu-cuenta"
          />
          <Input
            type="url"
            label="YouTube URL"
            value={formData.social.youtube}
            onChange={(e) => handleChange('social', 'youtube', e.target.value)}
            placeholder="https://youtube.com/c/tu-canal"
          />
          <Alert variant="info">
            Solo las redes sociales con URL configurada se mostrarán en la tienda
            pública.
          </Alert>
          <Button
            variant="primary"
            onClick={() => handleSave('social')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Redes Sociales
          </Button>
        </div>
      ),
    },
    {
      id: 'business',
      label: 'Negocio',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="text"
              label="Moneda"
              value={formData.business.currency}
              onChange={(e) => handleChange('business', 'currency', e.target.value)}
              helperText="Ejemplo: USD, EUR, MXN"
            />
            <Input
              type="text"
              label="Símbolo de moneda"
              value={formData.business.currencySymbol}
              onChange={(e) =>
                handleChange('business', 'currencySymbol', e.target.value)
              }
              helperText="Ejemplo: $, €, £"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Tasa de impuesto (%)"
              value={formData.business.taxRate}
              onChange={(e) =>
                handleChange('business', 'taxRate', parseFloat(e.target.value) || 0)
              }
              min="0"
              max="100"
              step="0.01"
            />
            <Input
              type="text"
              label="Nombre del impuesto"
              value={formData.business.taxName}
              onChange={(e) => handleChange('business', 'taxName', e.target.value)}
              helperText="Ejemplo: IVA, GST"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              type="number"
              label="Pedido mínimo"
              value={formData.business.minOrder}
              onChange={(e) =>
                handleChange('business', 'minOrder', parseFloat(e.target.value) || 0)
              }
              min="0"
              step="0.01"
            />
            <Input
              type="number"
              label="Monto para envío gratis"
              value={formData.business.freeShippingMin}
              onChange={(e) =>
                handleChange(
                  'business',
                  'freeShippingMin',
                  parseFloat(e.target.value) || 0
                )
              }
              min="0"
              step="0.01"
            />
            <Input
              type="number"
              label="Costo de envío"
              value={formData.business.shippingCost}
              onChange={(e) =>
                handleChange(
                  'business',
                  'shippingCost',
                  parseFloat(e.target.value) || 0
                )
              }
              min="0"
              step="0.01"
            />
          </div>
          <Button
            variant="primary"
            onClick={() => handleSave('business')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Configuración
          </Button>
        </div>
      ),
    },
    {
      id: 'appearance',
      label: 'Apariencia',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Color Primario
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.theme.colors.primary}
                  onChange={(e) => {
                    const newColor = e.target.value;
                    handleNestedChange('theme', 'colors', 'primary', newColor);
                    // Actualizar primaryHover automáticamente (oscurecer 10%)
                    const darker = darkenColor(newColor, -10);
                    handleNestedChange('theme', 'colors', 'primaryHover', darker);
                  }}
                  className="w-16 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.theme.colors.primary}
                  onChange={(e) => {
                    const newColor = e.target.value;
                    handleNestedChange('theme', 'colors', 'primary', newColor);
                    // Actualizar primaryHover automáticamente
                    if (newColor.match(/^#[0-9A-F]{6}$/i)) {
                      const darker = darkenColor(newColor, -10);
                      handleNestedChange('theme', 'colors', 'primaryHover', darker);
                    }
                  }}
                  className="flex-1"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Color Secundario
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.theme.colors.secondary}
                  onChange={(e) =>
                    handleNestedChange(
                      'theme',
                      'colors',
                      'secondary',
                      e.target.value
                    )
                  }
                  className="w-16 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.theme.colors.secondary}
                  onChange={(e) =>
                    handleNestedChange(
                      'theme',
                      'colors',
                      'secondary',
                      e.target.value
                    )
                  }
                  className="flex-1"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Color de Acento
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.theme.colors.accent}
                  onChange={(e) =>
                    handleNestedChange('theme', 'colors', 'accent', e.target.value)
                  }
                  className="w-16 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.theme.colors.accent}
                  onChange={(e) =>
                    handleNestedChange('theme', 'colors', 'accent', e.target.value)
                  }
                  className="flex-1"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Color de Fondo
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.theme.colors.background}
                  onChange={(e) =>
                    handleNestedChange(
                      'theme',
                      'colors',
                      'background',
                      e.target.value
                    )
                  }
                  className="w-16 h-10 rounded border border-border cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.theme.colors.background}
                  onChange={(e) =>
                    handleNestedChange(
                      'theme',
                      'colors',
                      'background',
                      e.target.value
                    )
                  }
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          {/* Vista previa */}
          <div className="bg-background border border-border rounded-lg p-6">
            <h3 className="font-semibold text-text mb-4">Vista Previa</h3>
            <div className="space-y-3">
              <div
                className="p-4 rounded-lg text-white"
                style={{ backgroundColor: formData.theme.colors.primary }}
              >
                Botón Primario
              </div>
              <div
                className="p-4 rounded-lg text-white"
                style={{ backgroundColor: formData.theme.colors.secondary }}
              >
                Botón Secundario
              </div>
              <div
                className="p-4 rounded-lg text-white"
                style={{ backgroundColor: formData.theme.colors.accent }}
              >
                Elemento de Acento
              </div>
            </div>
          </div>

          <Button
            variant="primary"
            onClick={() => handleSave('theme')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Apariencia
          </Button>
        </div>
      ),
    },
    {
      id: 'features',
      label: 'Funcionalidades',
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.features.enableOffers}
                onChange={(e) =>
                  handleChange('features', 'enableOffers', e.target.checked)
                }
                className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
              />
              <div>
                <span className="font-medium text-text">Habilitar ofertas</span>
                <p className="text-sm text-text-light">
                  Permite marcar productos como oferta
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.features.enableWhatsappButton}
                onChange={(e) =>
                  handleChange('features', 'enableWhatsappButton', e.target.checked)
                }
                className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
              />
              <div>
                <span className="font-medium text-text">
                  Habilitar botón WhatsApp
                </span>
                <p className="text-sm text-text-light">
                  Muestra botón flotante de WhatsApp en la tienda
                </p>
              </div>
            </label>

            <Input
              type="number"
              label="Máximo de imágenes por producto"
              value={formData.features.maxImagesPerProduct}
              onChange={(e) =>
                handleChange(
                  'features',
                  'maxImagesPerProduct',
                  parseInt(e.target.value) || 1
                )
              }
              min="1"
              max="10"
            />
          </div>
          <Button
            variant="primary"
            onClick={() => handleSave('features')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Funcionalidades
          </Button>
        </div>
      ),
    },
    {
      id: 'payments',
      label: 'Métodos de Pago',
      content: (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-text">Métodos de Pago</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPaymentModalOpen(true)}
            >
              <Plus size={16} className="mr-1" />
              Agregar Método
            </Button>
          </div>

          <div className="space-y-3">
            {formData.paymentMethods.map((method) => (
              <div
                key={method.id}
                className="flex items-center justify-between p-4 bg-background border border-border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{method.icon}</span>
                  <div>
                    <p className="font-medium text-text">{method.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={method.enabled}
                      onChange={() => handleTogglePaymentMethod(method.id)}
                      className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-text-light">
                      {method.enabled ? 'Habilitado' : 'Deshabilitado'}
                    </span>
                  </label>
                  <button
                    onClick={() => handleDeletePaymentMethod(method.id)}
                    className="p-1 text-danger hover:bg-danger/10 rounded transition-colors"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="primary"
            onClick={() => handleSave('paymentMethods')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Métodos de Pago
          </Button>
        </div>
      ),
    },
    {
      id: 'orderStatuses',
      label: 'Estados de Pedido',
      content: (
        <div className="space-y-6">
          <Alert variant="info">
            El estado "Entregado" (delivered) es especial y no se puede eliminar,
            ya que activa la creación automática de ventas.
          </Alert>

          <div className="space-y-4">
            {formData.orderStatuses.map((status) => (
              <div
                key={status.id}
                className="p-4 bg-background border border-border rounded-lg"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    type="text"
                    label="Nombre"
                    value={status.name}
                    onChange={(e) =>
                      handleUpdateOrderStatus(status.id, 'name', e.target.value)
                    }
                    disabled={status.id === 'delivered'}
                  />
                  <div>
                    <label className="block text-sm font-medium text-text mb-2">
                      Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={status.color}
                        onChange={(e) =>
                          handleUpdateOrderStatus(status.id, 'color', e.target.value)
                        }
                        className="w-16 h-10 rounded border border-border cursor-pointer"
                        disabled={status.id === 'delivered'}
                      />
                      <Input
                        type="text"
                        value={status.color}
                        onChange={(e) =>
                          handleUpdateOrderStatus(status.id, 'color', e.target.value)
                        }
                        className="flex-1"
                        disabled={status.id === 'delivered'}
                      />
                    </div>
                  </div>
                  <div className="flex items-end">
                    <Badge
                      variant="primary"
                      style={{
                        backgroundColor: `${status.color}20`,
                        color: status.color,
                      }}
                    >
                      {status.name}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="primary"
            onClick={() => handleSave('orderStatuses')}
            className="w-full"
          >
            <Save size={18} className="mr-2" />
            Guardar Estados
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Información y acciones */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-text-light">
            Personaliza tu tienda sin tocar código
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setIsResetModalOpen(true)}
        >
          <RotateCcw size={18} className="mr-2" />
          Restaurar Valores por Defecto
        </Button>
      </div>

      {/* Mensaje de guardado */}
      {savedMessage && (
        <Alert variant="success" dismissible onDismiss={() => setSavedMessage('')}>
          {savedMessage}
        </Alert>
      )}

      {/* Tabs */}
      <Card>
        <Tabs tabs={tabs} defaultTab="store" />
      </Card>

      {/* Modal Agregar Método de Pago */}
      <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setNewPaymentMethod({ name: '', icon: '' });
          }}
          title="Agregar Método de Pago"
          size="md"
        >
          <div className="space-y-4">
            <Input
              type="text"
              label="Nombre del método *"
              value={newPaymentMethod.name}
              onChange={(e) =>
                setNewPaymentMethod((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Ej: PayPal, Transferencia"
              required
            />
            <Input
              type="text"
              label="Icono (emoji) *"
              value={newPaymentMethod.icon}
              onChange={(e) =>
                setNewPaymentMethod((prev) => ({ ...prev, icon: e.target.value }))
              }
              placeholder="Ej: 💳, 💵, 🏦"
              required
              helperText="Usa un emoji para representar el método de pago"
            />
            <div className="flex gap-3">
              <Button
                variant="primary"
                onClick={handleAddPaymentMethod}
                className="flex-1"
              >
                Agregar
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsPaymentModalOpen(false);
                  setNewPaymentMethod({ name: '', icon: '' });
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </div>
      </Modal>

      {/* Modal Confirmar Reset */}
      <Modal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          title="Restaurar Valores por Defecto"
          size="md"
        >
          <div className="space-y-4">
            <Alert variant="warning">
              <p className="text-sm">
                ¿Estás seguro de restaurar todos los valores por defecto? Esta
                acción eliminará todas las personalizaciones guardadas.
              </p>
            </Alert>
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleReset} className="flex-1">
                Restaurar
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsResetModalOpen(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </div>
      </Modal>
    </div>
  );
};

export default SettingsManager;

