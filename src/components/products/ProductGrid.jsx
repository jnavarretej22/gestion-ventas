import ProductCard from './ProductCard';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';
import { Package } from 'lucide-react';

/**
 * Componente ProductGrid - Grid responsive de productos
 * 
 * @param {Object} props
 * @param {Array} props.products - Array de productos
 * @param {boolean} props.loading - Estado de carga
 * @param {string} props.emptyMessage - Mensaje cuando no hay productos
 * @param {Function} props.onAddToCart - Función opcional al agregar al carrito
 */
const ProductGrid = ({ products = [], loading = false, emptyMessage, onAddToCart }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-surface border border-border rounded-lg overflow-hidden animate-pulse">
            <div className="aspect-square bg-background" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-background rounded w-3/4" />
              <div className="h-6 bg-background rounded w-1/2" />
              <div className="h-10 bg-background rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Package size={64} className="text-text-light opacity-30" />}
        title={emptyMessage || 'No se encontraron productos'}
        description="Intenta ajustar los filtros de búsqueda"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
};

export default ProductGrid;

