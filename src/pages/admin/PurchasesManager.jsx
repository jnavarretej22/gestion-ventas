import { useState, useEffect } from 'react';
import {
  Plus,
  Eye,
  Trash2,
  X,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { purchasesService } from '../../services/purchases.service';
import { productsService } from '../../services/products.service';
import { useToast } from '../../components/ui/ToastContainer';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';

/**
 * Página PurchasesManager - Gestión de compras (ADMIN)
 * Las compras registran cuando el negocio compra mercadería a proveedores
 */
const PurchasesManager = () => {
  const { success, error } = useToast();
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isNewPurchaseModalOpen, setIsNewPurchaseModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    supplier: '',
    notes: '',
    items: [],
  });
  const [productSearch, setProductSearch] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    const allPurchases = purchasesService.getAll();
    const allProducts = productsService.getAll();
    setPurchases(allPurchases);
    setProducts(allProducts);
    setLoading(false);
  };

  const handleCreatePurchase = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      supplier: '',
      notes: '',
      items: [],
    });
    setProductSearch('');
    setErrors({});
    setIsNewPurchaseModalOpen(true);
  };

  const handleViewDetail = (purchase) => {
    setSelectedPurchase(purchase);
    setIsDetailModalOpen(true);
  };

  const handleDeletePurchase = (purchase) => {
    setPurchaseToDelete(purchase);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (purchaseToDelete) {
      try {
        // Nota: En producción, aquí se debería revertir el stock
        // Por simplicidad, solo eliminamos el registro
        purchasesService.delete(purchaseToDelete.id);
        loadData();
        setIsDeleteModalOpen(false);
        setPurchaseToDelete(null);
        success('Compra eliminada correctamente');
      } catch (err) {
        error('Error al eliminar la compra: ' + (err.message || 'Error desconocido'));
      }
    }
  };

  const handleAddProduct = () => {
    if (!productSearch.trim()) return;

    // Buscar producto
    const foundProduct = products.find(
      (p) =>
        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.sku?.toLowerCase().includes(productSearch.toLowerCase())
    );

    if (!foundProduct) {
      error('Producto no encontrado');
      return;
    }

    // Verificar si ya está en la lista
    if (formData.items.some((item) => item.productId === foundProduct.id)) {
      error('Este producto ya está en la lista');
      return;
    }

    // Agregar producto
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: foundProduct.id,
          productName: foundProduct.name,
          quantity: 1,
          unitPrice: foundProduct.costPrice || 0,
        },
      ],
    }));
    setProductSearch('');
  };

  const handleRemoveProduct = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    }));
  };

  const calculateTotal = () => {
    return formData.items.reduce(
      (sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0),
      0
    );
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.supplier.trim()) {
      newErrors.supplier = 'El proveedor es requerido';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'Debe agregar al menos un producto';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const purchaseData = {
      date: formData.date,
      supplier: formData.supplier.trim(),
      notes: formData.notes.trim(),
      items: formData.items.map((item) => ({
        productId: item.productId,
        name: item.productName,
        quantity: parseInt(item.quantity) || 0,
        unitPrice: parseFloat(item.unitPrice) || 0,
      })),
      total: calculateTotal(),
    };

    try {
      // Crear compra (esto actualiza el stock automáticamente)
      purchasesService.create(purchaseData);

      // Actualizar precio de compra de productos si cambió
      formData.items.forEach((item) => {
        const product = productsService.getById(item.productId);
        if (product && item.unitPrice > 0) {
          productsService.update(item.productId, {
            costPrice: item.unitPrice,
          });
        }
      });

      setIsNewPurchaseModalOpen(false);
      loadData();
      success('Compra registrada correctamente. Stock actualizado.');
    } catch (err) {
      error('Error al registrar la compra: ' + (err.message || 'Error desconocido'));
    }
  };

  const formatPrice = (price) => {
    return `$${price?.toFixed(2) || '0.00'}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Columnas de la tabla
  const columns = [
    {
      key: 'id',
      label: 'Compra',
      render: (value) => (
        <span className="font-mono text-sm">#{value.substring(0, 8)}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (value) => formatDate(value),
    },
    {
      key: 'supplier',
      label: 'Proveedor',
    },
    {
      key: 'items',
      label: 'Items',
      render: (_, row) => (
        <span>{row.items?.length || 0} producto(s)</span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (value) => (
        <span className="font-semibold text-primary">{formatPrice(value)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetail(row)}
            className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
            aria-label="Ver detalle"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => handleDeletePurchase(row)}
            className="p-1 text-danger hover:bg-danger/10 rounded transition-colors"
            aria-label="Eliminar"
          >
            <Trash2 size={18} />
          </button>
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
              {purchases.length} compra{purchases.length !== 1 ? 's' : ''} registrada{purchases.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="primary" onClick={handleCreatePurchase}>
            <Plus size={20} className="mr-2" />
            Nueva Compra
          </Button>
        </div>

        {/* Tabla de Compras */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <Card>
            <Table
              columns={columns}
              data={purchases}
              emptyMessage="No hay compras registradas"
            />
          </Card>
        )}

        {/* Modal Nueva Compra */}
        <Modal
          isOpen={isNewPurchaseModalOpen}
          onClose={() => {
            setIsNewPurchaseModalOpen(false);
            setFormData({
              date: new Date().toISOString().split('T')[0],
              supplier: '',
              notes: '',
              items: [],
            });
          }}
          title="Nueva Compra"
          size="xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Fecha y Proveedor */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                type="date"
                label="Fecha *"
                value={formData.date}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, date: e.target.value }))
                }
                required
              />
              <Input
                type="text"
                label="Proveedor *"
                value={formData.supplier}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, supplier: e.target.value }))
                }
                error={errors.supplier}
                required
              />
            </div>

            {/* Observaciones */}
            <Input
              type="textarea"
              label="Observaciones"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              rows={3}
            />

            {/* Agregar Producto */}
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Agregar Producto
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Buscar por nombre o SKU..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddProduct();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddProduct}
                >
                  Agregar
                </Button>
              </div>
            </div>

            {/* Lista de Productos */}
            {errors.items && (
              <Alert variant="error">{errors.items}</Alert>
            )}

            {formData.items.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-text">Productos</h3>
                <div className="space-y-2">
                  {formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="bg-background border border-border rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <p className="font-medium text-text">{item.productName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveProduct(index)}
                          className="p-1 text-danger hover:bg-danger/10 rounded transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <Input
                          type="number"
                          label="Cantidad"
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateItem(
                              index,
                              'quantity',
                              parseInt(e.target.value) || 0
                            )
                          }
                          min="1"
                          required
                        />
                        <Input
                          type="number"
                          label="Precio Unitario"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleUpdateItem(
                              index,
                              'unitPrice',
                              parseFloat(e.target.value) || 0
                            )
                          }
                          min="0"
                          step="0.01"
                          required
                        />
                        <div className="flex items-end">
                          <div className="w-full">
                            <label className="block text-sm font-medium text-text mb-1">
                              Subtotal
                            </label>
                            <p className="text-lg font-semibold text-primary">
                              {formatPrice(
                                (item.quantity || 0) * (item.unitPrice || 0)
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Total */}
            {formData.items.length > 0 && (
              <div className="bg-background rounded-lg p-4 border border-border">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-text">Total:</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatPrice(calculateTotal())}
                  </span>
                </div>
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <Button type="submit" variant="primary" className="flex-1">
                Guardar Compra
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsNewPurchaseModalOpen(false);
                  setFormData({
                    date: new Date().toISOString().split('T')[0],
                    supplier: '',
                    notes: '',
                    items: [],
                  });
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal Detalle de Compra */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedPurchase(null);
          }}
          title={`Compra #${selectedPurchase?.id.substring(0, 8)}`}
          size="lg"
        >
          {selectedPurchase && (
            <div className="space-y-6">
              {/* Información */}
              <div>
                <h3 className="font-semibold text-text mb-3">
                  Información de la Compra
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-text-light">Número:</span>
                    <p className="font-mono font-semibold">{selectedPurchase.id}</p>
                  </div>
                  <div>
                    <span className="text-text-light">Fecha:</span>
                    <p>{formatDate(selectedPurchase.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-text-light">Proveedor:</span>
                    <p className="font-medium">{selectedPurchase.supplier}</p>
                  </div>
                  {selectedPurchase.notes && (
                    <div>
                      <span className="text-text-light">Observaciones:</span>
                      <p>{selectedPurchase.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Productos */}
              <div>
                <h3 className="font-semibold text-text mb-3">Productos Comprados</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-2">Producto</th>
                        <th className="text-right p-2">Cantidad</th>
                        <th className="text-right p-2">Precio Unitario</th>
                        <th className="text-right p-2">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedPurchase.items?.map((item, index) => (
                        <tr key={index} className="border-b border-border">
                          <td className="p-2">
                            <p className="font-medium">{item.name}</p>
                          </td>
                          <td className="p-2 text-right">{item.quantity}</td>
                          <td className="p-2 text-right">
                            {formatPrice(item.unitPrice)}
                          </td>
                          <td className="p-2 text-right font-semibold">
                            {formatPrice(item.quantity * item.unitPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-border">
                        <td colSpan={3} className="p-2 text-right font-semibold">
                          Total:
                        </td>
                        <td className="p-2 text-right text-lg font-bold text-primary">
                          {formatPrice(selectedPurchase.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Modal Confirmación Eliminar */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setPurchaseToDelete(null);
          }}
          title="Confirmar Eliminación"
          size="md"
        >
          {purchaseToDelete && (
            <div className="space-y-4">
              <Alert variant="warning">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={24} />
                  <div>
                    <p className="font-semibold mb-1">
                      ¿Estás seguro de eliminar esta compra?
                    </p>
                    <p className="text-sm">
                      Esta acción no se puede deshacer. La compra{' '}
                      <strong>#{purchaseToDelete.id.substring(0, 8)}</strong> será
                      eliminada permanentemente.
                    </p>
                    <p className="text-sm mt-2 text-warning">
                      Nota: El stock de los productos NO se revertirá automáticamente.
                    </p>
                  </div>
                </div>
              </Alert>
              <div className="flex gap-3">
                <Button
                  variant="danger"
                  onClick={confirmDelete}
                  className="flex-1"
                >
                  Eliminar
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setPurchaseToDelete(null);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </Modal>
    </div>
  );
};

export default PurchasesManager;

