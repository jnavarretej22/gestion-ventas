import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useStore } from '../../hooks/useStore';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import ProductDetail from '../../components/products/ProductDetail';

/**
 * Página ProductDetailPage - Detalle del producto
 */
const ProductDetailPage = () => {
  const { id } = useParams();
  const { labels } = useStore();
  const product = productsService.getById(id);
  const category = product ? categoriesService.getById(product.categoryId) : null;

  return (
    <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        {product && (
          <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              {labels.home}
            </Link>
            <ChevronRight size={16} />
            <Link
              to="/productos"
              className="hover:text-primary transition-colors"
            >
              {labels.products}
            </Link>
            {category && (
              <>
                <ChevronRight size={16} />
                <Link
                  to={`/categorias/${category.id}`}
                  className="hover:text-primary transition-colors"
                >
                  {category.name}
                </Link>
              </>
            )}
            {product && (
              <>
                <ChevronRight size={16} />
                <span className="text-text">{product.name}</span>
              </>
            )}
          </nav>
        )}

        <ProductDetail />
      </div>
  );
};

export default ProductDetailPage;

