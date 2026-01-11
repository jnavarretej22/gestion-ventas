import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import { useToast } from '../../components/ui/ToastContainer';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Alert from '../../components/ui/Alert';
import ProductForm from '../../components/products/ProductForm';
import Spinner from '../../components/ui/Spinner';

/**
 * Página ProductsManager - Gestión de productos (ADMIN)
 */
const ProductsManager = () => {
  const { success, error } = useToast();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isOfferPriceModalOpen, setIsOfferPriceModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [productForOffer, setProductForOffer] = useState(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    stockStatus: 'all',
    offerStatus: 'all',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, filters]);

  const loadData = () => {
    setLoading(true);
    const allProducts = productsService.getAll();
    const allCategories = categoriesService.getAll();

    // Agregar nombre de categoría a cada producto
    const productsWithCategory = allProducts.map((product) => {
      const category = categoriesService.getById(product.categoryId);
      return {
        ...product,
        categoryName: category?.name || 'Sin categoría',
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
          p.description?.toLowerCase().includes(searchLower) ||
          p.sku?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por categoría
    if (filters.category) {
      filtered = filtered.filter((p) => p.categoryId === filters.category);
    }

    // Filtro por estado de stock
    if (filters.stockStatus === 'available') {
      filtered = filtered.filter((p) => (p.stock || 0) > 0);
    } else if (filters.stockStatus === 'outOfStock') {
      filtered = filtered.filter((p) => (p.stock || 0) <= 0);
    }

    // Filtro por oferta
    if (filters.offerStatus === 'onOffer') {
      filtered = filtered.filter((p) => p.onOffer === true);
    } else if (filters.offerStatus === 'noOffer') {
      filtered = filtered.filter((p) => !p.onOffer);
    }

    setFilteredProducts(filtered);
    setCurrentPage(1);
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = (product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      productsService.delete(productToDelete.id);
      loadData();
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const handleBulkDelete = () => {
    if (selectedProducts.length === 0) return;
    if (
      window.confirm(
        `¿Estás seguro de eliminar ${selectedProducts.length} producto(s)?`
      )
    ) {
      selectedProducts.forEach((id) => {
        productsService.delete(id);
      });
      setSelectedProducts([]);
      loadData();
      success(`${selectedProducts.length} producto(s) eliminado(s) correctamente`);
    }
  };

  const handleBulkToggleOffer = () => {
    if (selectedProducts.length === 0) return;
    selectedProducts.forEach((id) => {
      const product = productsService.getById(id);
      if (product) {
        productsService.toggleOffer(id);
      }
    });
    setSelectedProducts([]);
    loadData();
    success(`Oferta ${selectedProducts.length > 0 ? 'activada' : 'desactivada'} en ${selectedProducts.length} producto(s)`);
  };

  const handleToggleOffer = (product) => {
    if (product.onOffer) {
      // Desactivar oferta
      productsService.update(product.id, { onOffer: false });
      loadData();
      success('Oferta desactivada');
    } else {
      // Activar oferta - verificar si tiene precio de oferta
      if (!product.offerPrice) {
        setProductForOffer(product);
        setOfferPrice('');
        setIsOfferPriceModalOpen(true);
      } else {
        productsService.update(product.id, { onOffer: true });
        loadData();
        success('Oferta activada');
      }
    }
  };

  const confirmOfferPrice = () => {
    if (!productForOffer || !offerPrice) return;

    const price = parseFloat(offerPrice);
    if (isNaN(price) || price <= 0) {
      error('El precio debe ser un número válido mayor a 0');
      return;
    }
    if (price >= productForOffer.price) {
      error('El precio de oferta debe ser menor al precio normal');
      return;
    }

    productsService.update(productForOffer.id, {
      onOffer: true,
      offerPrice: price,
    });
    setIsOfferPriceModalOpen(false);
    setProductForOffer(null);
    setOfferPrice('');
    loadData();
    success('Oferta activada correctamente');
  };

  const handleProductSubmit = (productData) => {
    try {
      if (editingProduct) {
        // Editar
        productsService.update(editingProduct.id, productData);
        success('Producto actualizado correctamente');
      } else {
        // Crear
        productsService.create(productData);
        success('Producto creado correctamente');
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      loadData();
    } catch (err) {
      error('Error al guardar el producto: ' + (err.message || 'Error desconocido'));
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    const currentPageProducts = paginatedProducts.map((p) => p.id);
    if (selectedProducts.length === currentPageProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts([...new Set([...selectedProducts, ...currentPageProducts])]);
    }
  };

  const formatPrice = (price) => {
    return `$${price?.toFixed(2) || '0.00'}`;
  };

  // Paginación
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  // Columnas de la tabla
  const columns = [
    {
      key: 'checkbox',
      label: (
        <input
          type="checkbox"
          checked={
            paginatedProducts.length > 0 &&
            paginatedProducts.every((p) => selectedProducts.includes(p.id))
          }
          onChange={handleSelectAll}
          className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
        />
      ),
      render: (_, row) => (
        <input
          type="checkbox"
          checked={selectedProducts.includes(row.id)}
          onChange={() => handleSelectProduct(row.id)}
          className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
        />
      ),
    },
    {
      key: 'image',
      label: 'Imagen',
      render: (_, row) => (
        <img
          src={row.image || 'https://placehold.co/50x50/E2E8F0/64748B?text=Sin+imagen'}
          alt={row.name}
          className="w-12 h-12 object-cover rounded"
        />
      ),
    },
    {
      key: 'name',
      label: 'Nombre',
      render: (value) => <span className="font-medium">{value}</span>,
    },
    {
      key: 'categoryName',
      label: 'Categoría',
    },
    {
      key: 'costPrice',
      label: 'Precio Compra',
      render: (value) => formatPrice(value),
    },
    {
      key: 'price',
      label: 'Precio Venta',
      render: (value, row) => (
        <div>
          {row.onOffer && row.offerPrice ? (
            <>
              <span className="line-through text-text-light text-sm">
                {formatPrice(value)}
              </span>
              <br />
              <span className="text-danger font-bold">
                {formatPrice(row.offerPrice)}
              </span>
            </>
          ) : (
            <span>{formatPrice(value)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (value) => {
        const stock = value || 0;
        return (
          <Badge
            variant={stock === 0 ? 'danger' : stock < 10 ? 'warning' : 'success'}
            size="sm"
          >
            {stock}
          </Badge>
        );
      },
    },
    {
      key: 'onOffer',
      label: 'Oferta',
      render: (value, row) => (
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={value || false}
            onChange={() => handleToggleOffer(row)}
            className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
          />
        </label>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEditProduct(row)}
            className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
            aria-label="Editar"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDeleteProduct(row)}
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-text-light">
            {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" onClick={handleCreateProduct}>
            <Plus size={20} className="mr-2" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <Card>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <Input
                type="text"
                placeholder="Buscar productos..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                icon={<Search size={18} />}
              />
            </div>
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
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="select"
                label="Stock"
                value={filters.stockStatus}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, stockStatus: e.target.value }))
                }
                options={[
                  { value: 'all', label: 'Todos' },
                  { value: 'available', label: 'Disponibles' },
                  { value: 'outOfStock', label: 'Agotados' },
                ]}
              />
              <Input
                type="select"
                label="Oferta"
                value={filters.offerStatus}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, offerStatus: e.target.value }))
                }
                options={[
                  { value: 'all', label: 'Todos' },
                  { value: 'onOffer', label: 'En oferta' },
                  { value: 'noOffer', label: 'Sin oferta' },
                ]}
              />
            </div>
          </div>
      </Card>

      {/* Acciones masivas */}
      {selectedProducts.length > 0 && (
          <Alert variant="info" dismissible onDismiss={() => setSelectedProducts([])}>
            <div className="flex items-center justify-between">
              <span>
                {selectedProducts.length} producto(s) seleccionado(s)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkToggleOffer}
                >
                  {selectedProducts.some((id) => {
                    const p = products.find((prod) => prod.id === id);
                    return !p?.onOffer;
                  })
                    ? 'Activar oferta'
                    : 'Desactivar oferta'}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  <Trash2 size={16} className="mr-1" />
                  Eliminar
                </Button>
              </div>
            </div>
          </Alert>
      )}

      {/* Tabla de productos */}
      {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <Card>
              <Table
                columns={columns}
                data={paginatedProducts}
                emptyMessage="No se encontraron productos"
              />
            </Card>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-text-light">
                  Mostrando {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredProducts.length)} de {filteredProducts.length} productos
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  <span className="flex items-center px-4 text-sm text-text">
                    Página {currentPage} de {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
      )}

      {/* Modal de Producto */}
      <Modal
          isOpen={isProductModalOpen}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
          title={editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
          size="xl"
        >
          <ProductForm
            initialData={editingProduct}
            onSubmit={handleProductSubmit}
            onCancel={() => {
              setIsProductModalOpen(false);
              setEditingProduct(null);
            }}
          />
      </Modal>

      {/* Modal de Confirmación de Eliminación */}
      <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
          }}
          title="Confirmar Eliminación"
          size="md"
        >
          {productToDelete && (
            <div className="space-y-4">
              <Alert variant="error">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={24} />
                  <div>
                    <p className="font-semibold mb-1">
                      ¿Estás seguro de eliminar este producto?
                    </p>
                    <p className="text-sm">
                      Esta acción no se puede deshacer. El producto{' '}
                      <strong>"{productToDelete.name}"</strong> será eliminado
                      permanentemente.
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
                    setProductToDelete(null);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
      </Modal>

      {/* Modal de Precio de Oferta */}
      <Modal
          isOpen={isOfferPriceModalOpen}
          onClose={() => {
            setIsOfferPriceModalOpen(false);
            setProductForOffer(null);
            setOfferPrice('');
          }}
          title="Precio de Oferta"
          size="md"
        >
          {productForOffer && (
            <div className="space-y-4">
              <p className="text-text">
                El producto <strong>"{productForOffer.name}"</strong> no tiene
                precio de oferta configurado.
              </p>
              <p className="text-sm text-text-light">
                Precio normal: <strong>{formatPrice(productForOffer.price)}</strong>
              </p>
              <Input
                type="number"
                label="Precio de oferta *"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                min="0"
                step="0.01"
                helperText="Debe ser menor al precio normal"
                required
              />
              <div className="flex gap-3">
                <Button
                  variant="primary"
                  onClick={confirmOfferPrice}
                  className="flex-1"
                  disabled={!offerPrice || parseFloat(offerPrice) >= productForOffer.price}
                >
                  Activar Oferta
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsOfferPriceModalOpen(false);
                    setProductForOffer(null);
                    setOfferPrice('');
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

export default ProductsManager;

