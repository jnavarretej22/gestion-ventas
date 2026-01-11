import { Link } from 'react-router-dom';
import { ChevronRight, Tag } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import ProductGrid from '../../components/products/ProductGrid';
import { useState, useEffect } from 'react';

/**
 * Página OffersPage - Productos en oferta
 */
const OffersPage = () => {
  const { labels } = useStore();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const allOffers = productsService.getOffers();
    // Agregar nombre de categoría
    const offersWithCategory = allOffers.map((product) => {
      const category = categoriesService.getById(product.categoryId);
      return {
        ...product,
        categoryName: category?.name,
      };
    });
    setOffers(offersWithCategory);
    setLoading(false);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
          <Link to="/" className="hover:text-primary transition-colors">
            {labels.home}
          </Link>
          <ChevronRight size={16} />
          <span className="text-text">{labels.offers}</span>
        </nav>

        {/* Banner destacado */}
        <div
          className="bg-gradient-to-r from-primary to-primary-hover text-white rounded-lg p-8 mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Tag size={48} />
            <div>
              <h1 className="text-4xl font-bold mb-2">{labels.offers}</h1>
              <p className="text-lg opacity-90">
                Aprovecha nuestras mejores ofertas y ahorra en tus compras favoritas
              </p>
            </div>
          </div>
        </div>

        {/* Productos en oferta */}
        <ProductGrid
          products={offers}
          loading={loading}
          emptyMessage="No hay productos en oferta en este momento"
        />
      </div>
  );
};

export default OffersPage;

