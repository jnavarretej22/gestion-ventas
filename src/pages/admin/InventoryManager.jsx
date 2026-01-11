import { useState, useEffect } from 'react';
import {
  Search,
  Edit,
  Package,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';

/**
 * Página InventoryManager - Gestión de inventario (ADMIN)
 */
const InventoryManager = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    stockStatus: 'all',
  });
  const [isAdjustStockModalOpen, setIsAdjustStockModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustmentData, setAdjustmentData] = useState({
    type: 'entry',
    quantity: '',
    reason: '',
  });
  const [errors, setErrors] = useState({});

  const MIN_STOCK_DEFAULT = 10;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const loadData = () => {
    setLoading(true);
    const allProducts = productsService.getAll();
    const allCategories = categoriesService.getAll();

    // Agregar nombre de categoría
    const productsWithCategory = allProducts.map((product) => {
      const category = categoriesService.getById(product.categoryId);
      return {
        ...product,
        categoryName: category?.name || 'Sin categoría',
        minStock: product.minStock || MIN_STOCK_DEFAULT,
      };
    });

    setProducts(productsWithCategory);
    setCategories(allCategories);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Filtro por búsqueda
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.sku?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por categoría
    if (filters.category) {
      filtered = filtered.filter((p) => p.categoryId === filters.category);
    }

    // Filtro por estado de stock
    if (filters.stockStatus === 'low') {
      filtered = filtered.filter(
        (p) => (p.stock || 0) < (p.minStock || MIN_STOCK_DEFAULT)
      );
    } else if (filters.stockStatus === 'out') {
      filtered = filtered.filter((p) => (p.stock || 0) <= 0);
    } else if (filters.stockStatus === 'ok') {
      filtered = filtered.filter(
        (p) => (p.stock || 0) >= (p.minStock || MIN_STOCK_DEFAULT)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleAdjustStock = (product) => {
    setSelectedProduct(product);
    setAdjustmentData({
      type: 'entry',
      quantity: '',
      reason: '',
    });
    setErrors({});
    setIsAdjustStockModalOpen(true);
  };

  const handleAdjustmentSubmit = (e) => {
    e.preventDefault();

    if (!adjustmentData.quantity || parseFloat(adjustmentData.quantity) <= 0) {
      setErrors({ quantity: 'La cantidad debe ser mayor a 0' });
      return;
    }

    if (!adjustmentData.reason.trim()) {
      setErrors({ reason: 'El motivo es requerido' });
      return;
    }

    const quantity =
      adjustmentData.type === 'entry'
        ? parseFloat(adjustmentData.quantity)
        : -parseFloat(adjustmentData.quantity);

    productsService.updateStock(selectedProduct.id, quantity);

    setIsAdjustStockModalOpen(false);
    setSelectedProduct(null);
    loadData();
  };

  const formatPrice = (price) => {
    return `$${price?.toFixed(2) || '0.00'}`;
  };

  const getStockStatus = (product) => {
    const stock = product.stock || 0;
    const minStock = product.minStock || MIN_STOCK_DEFAULT;

    if (stock === 0) {
      return { label: 'Agotado', variant: 'danger', color: '#EF4444' };
    } else if (stock < minStock) {
      return { label: 'Bajo', variant: 'warning', color: '#F59E0B' };
    } else {
      return { label: 'OK', variant: 'success', color: '#22C55E' };
    }
  };

  // Calcular estadísticas
  const stats = {
    totalProducts: filteredProducts.length,
    lowStockProducts: filteredProducts.filter(
      (p) => (p.stock || 0) < (p.minStock || MIN_STOCK_DEFAULT) && (p.stock || 0) > 0
    ).length,
    outOfStockProducts: filteredProducts.filter((p) => (p.stock || 0) <= 0)
      .length,
    totalInventoryValue: filteredProducts.reduce(
      (sum, p) => sum + (p.stock || 0) * (p.costPrice || 0),
      0
    ),
  };

  const lowStockProducts = filteredProducts
    .filter((p) => (p.stock || 0) < (p.minStock || MIN_STOCK_DEFAULT))
    .sort((a, b) => (a.stock || 0) - (b.stock || 0));

  // Columnas de la tabla
  const columns = [
    {
      key: 'product',
      label: 'Producto',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          {row.image ? (
            <img
              src={row.image}
              alt={row.name}
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            <div className="w-12 h-12 bg-background rounded flex items-center justify-center">
              <Package size={20} className="text-text-light" />
            </div>
          )}
          <div>
            <p className="font-medium text-text">{row.name}</p>
            {row.sku && (
              <p className="text-xs text-text-light font-mono">{row.sku}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'categoryName',
      label: 'Categoría',
    },
    {
      key: 'stock',
      label: 'Stock Actual',
      render: (value) => (
        <span className="font-semibold text-text">{value || 0}</span>
      ),
    },
    {
      key: 'minStock',
      label: 'Stock Mínimo',
      render: (value, row) => row.minStock || MIN_STOCK_DEFAULT,
    },
    {
      key: 'costPrice',
      label: 'Precio Compra',
      render: (value) => formatPrice(value),
    },
    {
      key: 'price',
      label: 'Precio Venta',
      render: (value) => formatPrice(value),
    },
    {
      key: 'inventoryValue',
      label: 'Valor en Inventario',
      render: (_, row) => {
        const value = (row.stock || 0) * (row.costPrice || 0);
        return <span className="font-semibold">{formatPrice(value)}</span>;
      },
    },
    {
      key: 'status',
      label: 'Estado',
      render: (_, row) => {
        const status = getStockStatus(row);
        return (
          <Badge
            variant="primary"
            style={{ backgroundColor: `${status.color}20`, color: status.color }}
          >
            {status.label}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      label: 'Acción',
      render: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleAdjustStock(row)}
        >
          <Edit size={16} className="mr-1" />
          Ajustar
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
        {/* Información */}
        <div>
          <p className="text-text-light">
            Gestión de stock y productos
          </p>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Total Productos</p>
                <p className="text-3xl font-bold text-text">
                  {stats.totalProducts}
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Package size={32} className="text-primary" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Stock Bajo</p>
                <p className="text-3xl font-bold text-warning">
                  {stats.lowStockProducts}
                </p>
              </div>
              <div className="p-3 bg-warning/10 rounded-lg">
                <AlertTriangle size={32} className="text-warning" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Agotados</p>
                <p className="text-3xl font-bold text-danger">
                  {stats.outOfStockProducts}
                </p>
              </div>
              <div className="p-3 bg-danger/10 rounded-lg">
                <AlertTriangle size={32} className="text-danger" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Valor Total</p>
                <p className="text-3xl font-bold text-accent">
                  {formatPrice(stats.totalInventoryValue)}
                </p>
              </div>
              <div className="p-3 bg-accent/10 rounded-lg">
                <Package size={32} className="text-accent" />
              </div>
            </div>
          </Card>
        </div>

        {/* Alertas de productos que necesitan reposición */}
        {lowStockProducts.length > 0 && (
          <Alert variant="warning" dismissible>
            <div className="flex items-start gap-3">
              <AlertTriangle size={24} />
              <div>
                <p className="font-semibold mb-1">
                  {lowStockProducts.length} producto(s) necesitan reposición
                </p>
                <p className="text-sm">
                  Hay productos con stock por debajo del mínimo establecido.
                </p>
              </div>
            </div>
          </Alert>
        )}

        {/* Filtros */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              type="text"
              placeholder="Buscar productos..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              icon={<Search size={18} />}
            />
            <Input
              type="select"
              label="Categoría"
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, category: e.target.value }))
              }
              options={[
                { value: '', label: 'Todas las categorías' },
                ...categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                })),
              ]}
            />
            <Input
              type="select"
              label="Estado de Stock"
              value={filters.stockStatus}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, stockStatus: e.target.value }))
              }
              options={[
                { value: 'all', label: 'Todos' },
                { value: 'ok', label: 'OK' },
                { value: 'low', label: 'Bajo' },
                { value: 'out', label: 'Agotados' },
              ]}
            />
          </div>
        </Card>

        {/* Tabla de Inventario */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <Card>
            <Table
              columns={columns}
              data={filteredProducts}
              emptyMessage="No se encontraron productos"
            />
          </Card>
        )}

        {/* Modal Ajustar Stock */}
        <Modal
          isOpen={isAdjustStockModalOpen}
          onClose={() => {
            setIsAdjustStockModalOpen(false);
            setSelectedProduct(null);
          }}
          title={`Ajustar Stock - ${selectedProduct?.name}`}
          size="md"
        >
          {selectedProduct && (
            <form onSubmit={handleAdjustmentSubmit} className="space-y-4">
              <div className="bg-background rounded-lg p-4">
                <p className="text-sm text-text-light mb-1">Stock Actual</p>
                <p className="text-2xl font-bold text-text">
                  {selectedProduct.stock || 0} unidades
                </p>
              </div>

              <Input
                type="select"
                label="Tipo de Ajuste *"
                value={adjustmentData.type}
                onChange={(e) =>
                  setAdjustmentData((prev) => ({ ...prev, type: e.target.value }))
                }
                options={[
                  { value: 'entry', label: 'Entrada (sumar)' },
                  { value: 'exit', label: 'Salida (restar)' },
                ]}
                required
              />

              <Input
                type="number"
                label="Cantidad *"
                value={adjustmentData.quantity}
                onChange={(e) =>
                  setAdjustmentData((prev) => ({
                    ...prev,
                    quantity: e.target.value,
                  }))
                }
                error={errors.quantity}
                min="1"
                step="1"
                required
                helperText={
                  adjustmentData.type === 'exit'
                    ? `Stock resultante: ${Math.max(0, (selectedProduct.stock || 0) - (parseInt(adjustmentData.quantity) || 0))} unidades`
                    : `Stock resultante: ${(selectedProduct.stock || 0) + (parseInt(adjustmentData.quantity) || 0)} unidades`
                }
              />

              <Input
                type="select"
                label="Motivo *"
                value={adjustmentData.reason}
                onChange={(e) =>
                  setAdjustmentData((prev) => ({ ...prev, reason: e.target.value }))
                }
                error={errors.reason}
                required
                options={[
                  { value: '', label: 'Seleccionar motivo' },
                  { value: 'correction', label: 'Corrección de inventario' },
                  { value: 'return', label: 'Devolución' },
                  { value: 'damage', label: 'Daño/Pérdida' },
                  { value: 'adjustment', label: 'Ajuste manual' },
                  { value: 'other', label: 'Otro' },
                ]}
              />

              {adjustmentData.reason === 'other' && (
                <Input
                  type="text"
                  label="Especificar motivo"
                  value={adjustmentData.reason}
                  onChange={(e) =>
                    setAdjustmentData((prev) => ({
                      ...prev,
                      reason: e.target.value,
                    }))
                  }
                />
              )}

              <div className="flex gap-3 pt-4 border-t border-border">
                <Button type="submit" variant="primary" className="flex-1">
                  Aplicar Ajuste
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdjustStockModalOpen(false);
                    setSelectedProduct(null);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </Modal>
    </div>
  );
};

export default InventoryManager;

