import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ChevronRight, Filter } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import ProductGrid from '../../components/products/ProductGrid';
import ProductFilters from '../../components/products/ProductFilters';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

/**
 * Página Products - Lista de productos con filtros
 */
const Products = () => {
  const { labels } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    onlyOffers: searchParams.get('onlyOffers') === 'true',
    sortBy: searchParams.get('sortBy') || 'recent',
    search: searchParams.get('search') || '',
  });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    setLoading(true);
    const allProducts = productsService.getAll();
    
    // Agregar nombre de categoría a cada producto
    const productsWithCategory = allProducts.map((product) => {
      const category = categoriesService.getById(product.categoryId);
      return {
        ...product,
        categoryName: category?.name,
      };
    });

    setProducts(productsWithCategory);
    setLoading(false);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const applyFilters = () => {
    let filtered = [...products];

    // Filtro por categoría
    if (filters.category) {
      filtered = filtered.filter((p) => p.categoryId === filters.category);
    }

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

    // Filtro por rango de precio
    if (filters.minPrice) {
      filtered = filtered.filter((p) => p.price >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseFloat(filters.maxPrice));
    }

    // Filtro solo ofertas
    if (filters.onlyOffers) {
      filtered = filtered.filter((p) => p.onOffer === true);
    }

    // Ordenar
    switch (filters.sortBy) {
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'price-asc':
        filtered.sort((a, b) => {
          const priceA = a.onOffer && a.offerPrice ? a.offerPrice : a.price;
          const priceB = b.onOffer && b.offerPrice ? b.offerPrice : b.price;
          return priceA - priceB;
        });
        break;
      case 'price-desc':
        filtered.sort((a, b) => {
          const priceA = a.onOffer && a.offerPrice ? a.offerPrice : a.price;
          const priceB = b.onOffer && b.offerPrice ? b.offerPrice : b.price;
          return priceB - priceA;
        });
        break;
      default: // recent
        // Ya está ordenado por fecha de creación
        break;
    }

    setFilteredProducts(filtered);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    
    // Actualizar URL params
    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.minPrice) params.set('minPrice', newFilters.minPrice);
    if (newFilters.maxPrice) params.set('maxPrice', newFilters.maxPrice);
    if (newFilters.onlyOffers) params.set('onlyOffers', 'true');
    if (newFilters.sortBy !== 'recent') params.set('sortBy', newFilters.sortBy);
    if (newFilters.search) params.set('search', newFilters.search);
    
    setSearchParams(params);
  };

  // Paginación
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
          <Link to="/" className="hover:text-primary transition-colors">
            {labels.home}
          </Link>
          <ChevronRight size={16} />
          <span className="text-text">{labels.products}</span>
        </nav>

        {/* Título */}
        <h1 className="text-3xl font-bold text-text mb-8">{labels.products}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filtros - Desktop */}
          <div className="hidden lg:block">
            <ProductFilters onFilterChange={handleFilterChange} />
          </div>

          {/* Contenido principal */}
          <div className="lg:col-span-3">
            {/* Botón filtros móvil */}
            <div className="lg:hidden mb-4">
              <Button
                variant="outline"
                onClick={() => setIsFilterModalOpen(true)}
                className="w-full"
              >
                <Filter size={18} className="mr-2" />
                Filtros
              </Button>
            </div>

            {/* Grid de productos */}
            <ProductGrid
              products={paginatedProducts}
              loading={loading}
              emptyMessage="No se encontraron productos con los filtros aplicados"
            />

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Anterior
                </Button>
                <span className="text-text">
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
            )}
          </div>
        </div>

        {/* Modal de filtros móvil */}
        <Modal
          isOpen={isFilterModalOpen}
          onClose={() => setIsFilterModalOpen(false)}
          title="Filtros"
          size="md"
        >
          <ProductFilters onFilterChange={handleFilterChange} />
        </Modal>
      </div>
  );
};

export default Products;

