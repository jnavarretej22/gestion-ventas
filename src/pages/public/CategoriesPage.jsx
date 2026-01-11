import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, FolderTree } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { categoriesService } from '../../services/categories.service';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';

/**
 * Página CategoriesPage - Lista de todas las categorías
 */
const CategoriesPage = () => {
  const { labels } = useStore();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const allCategories = categoriesService
      .getAll()
      .filter((cat) => cat.active !== false);
    setCategories(allCategories);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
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
        <span className="text-text">{labels.categories}</span>
      </nav>

      {/* Título */}
      <h1 className="text-3xl font-bold text-text mb-8">{labels.categories}</h1>

      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree size={64} className="text-text-light opacity-30" />}
          title="No hay categorías disponibles"
          description="No hay categorías activas en este momento"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/categorias/${category.id}`}
              className="block"
            >
              <Card hoverable className="h-full">
                <div className="text-center">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  ) : category.icon ? (
                    <div className="text-6xl mb-4">{category.icon}</div>
                  ) : (
                    <div className="w-full h-48 bg-background rounded-lg mb-4 flex items-center justify-center">
                      <FolderTree size={64} className="text-text-light" />
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-text mb-2">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="text-sm text-text-light line-clamp-2">
                      {category.description}
                    </p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;

