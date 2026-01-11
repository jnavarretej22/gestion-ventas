import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import ProductGrid from '../../components/products/ProductGrid';

/**
 * Página CategoryPage - Productos de una categoría específica
 */
const CategoryPage = () => {
  const { id } = useParams();
  const { labels } = useStore();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cat = categoriesService.getById(id);
    setCategory(cat);

    if (cat) {
      const categoryProducts = productsService.getByCategory(id);
      // Agregar nombre de categoría
      const productsWithCategory = categoryProducts.map((product) => ({
        ...product,
        categoryName: cat.name,
      }));
      setProducts(productsWithCategory);
    }
    setLoading(false);
  }, [id]);

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-text mb-4">Categoría no encontrada</h1>
        <Link to="/productos">
          <button className="text-primary hover:underline">Volver a productos</button>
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
          <Link
            to="/productos"
            className="hover:text-primary transition-colors"
          >
            {labels.products}
          </Link>
          <ChevronRight size={16} />
          <span className="text-text">{category.name}</span>
        </nav>

        {/* Información de la categoría */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {category.icon && (
              <span className="text-5xl">{category.icon}</span>
            )}
            <div>
              <h1 className="text-4xl font-bold text-text">{category.name}</h1>
              {category.description && (
                <p className="text-text-light mt-2">{category.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Productos */}
        <ProductGrid
          products={products}
          loading={loading}
          emptyMessage={`No hay productos en la categoría ${category.name}`}
        />
      </div>
  );
};

export default CategoryPage;

