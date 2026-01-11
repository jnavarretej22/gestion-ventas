import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

/**
 * Componente ProductCard - Tarjeta de producto
 * 
 * @param {Object} props
 * @param {Object} props.product - Datos del producto
 * @param {Function} props.onAddToCart - Función opcional al agregar al carrito
 */
const ProductCard = ({ product, onAddToCart }) => {
  const { labels, business } = useStore();
  const { addToCart } = useCart();
  const [imageIndex, setImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const images = product.images && product.images.length > 0 
    ? product.images 
    : product.image 
    ? [product.image] 
    : [];

  const currentImage = images[imageIndex] || 'https://placehold.co/400x400/E2E8F0/64748B?text=Sin+imagen';
  const hasSecondImage = images.length > 1;
  const isOutOfStock = (product.stock || 0) <= 0;
  const isOnOffer = product.onOffer === true;
  const offerPrice = product.offerPrice || product.price;
  const hasDiscount = isOnOffer && offerPrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - offerPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock) return;

    addToCart(product, 1);
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const formatPrice = (price) => {
    return `${business.currencySymbol}${price.toFixed(2)}`;
  };

  return (
    <Link
      to={`/productos/${product.id}`}
      className="group block bg-surface border border-border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200"
      onMouseEnter={() => {
        setIsHovered(true);
        if (hasSecondImage) setImageIndex(1);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setImageIndex(0);
      }}
    >
      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-background">
        <img
          src={currentImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          {isOnOffer && hasDiscount && (
            <Badge variant="danger" size="sm">
              -{discountPercent}%
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="secondary" size="sm">
              {labels.outOfStock}
            </Badge>
          )}
        </div>

        {/* Overlay con botón en hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button
            variant="primary"
            size="sm"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="transform translate-y-2 group-hover:translate-y-0 transition-transform"
          >
            <ShoppingCart size={16} className="mr-1" />
            {labels.addToCart}
          </Button>
        </div>
      </div>

      {/* Información */}
      <div className="p-4">
        {/* Categoría */}
        {product.categoryName && (
          <p className="text-xs text-text-light mb-1">{product.categoryName}</p>
        )}

        {/* Nombre */}
        <h3 className="font-semibold text-text mb-2 line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>

        {/* Precio */}
        <div className="flex items-center gap-2 mb-3">
          {hasDiscount ? (
            <>
              <span className="text-lg font-bold text-primary">
                {formatPrice(offerPrice)}
              </span>
              <span className="text-sm text-text-light line-through">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-primary">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Stock */}
        {!isOutOfStock && product.stock !== undefined && (
          <p className="text-xs text-text-light mb-3">
            {labels.inStock}: {product.stock} unidades
          </p>
        )}

        {/* Botón agregar al carrito (móvil) */}
        <Button
          variant="primary"
          size="sm"
          className="w-full md:hidden"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
        >
          <ShoppingCart size={16} className="mr-1" />
          {labels.addToCart}
        </Button>
      </div>
    </Link>
  );
};

export default ProductCard;

