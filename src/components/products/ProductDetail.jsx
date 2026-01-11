import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingCart, Package, ArrowLeft, X } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import ProductCard from './ProductCard';

/**
 * Componente ProductDetail - Vista detallada del producto
 */
const ProductDetail = () => {
  const { id } = useParams();
  const { labels, business } = useStore();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState({});

  const product = productsService.getById(id);
  const category = product ? categoriesService.getById(product.categoryId) : null;
  const relatedProducts = product
    ? productsService
        .getByCategory(product.categoryId)
        .filter((p) => p.id !== product.id)
        .slice(0, 4)
    : [];

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text mb-4">Producto no encontrado</h1>
          <Link to="/productos">
            <Button variant="primary">Volver a productos</Button>
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : product.image
    ? [product.image]
    : ['https://placehold.co/600x600/E2E8F0/64748B?text=Sin+imagen'];

  const isOutOfStock = (product.stock || 0) <= 0;
  const isOnOffer = product.onOffer === true;
  const offerPrice = product.offerPrice || product.price;
  const hasDiscount = isOnOffer && offerPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - offerPrice) / product.price) * 100)
    : 0;

  const formatPrice = (price) => {
    return `${business.currencySymbol}${price.toFixed(2)}`;
  };

  // Inicializar variantes seleccionadas cuando cambia el producto
  useEffect(() => {
    if (!product) return;
    
    if (product.variants && product.variants.length > 0) {
      const initialVariants = {};
      product.variants.forEach((variant) => {
        if (variant.options && variant.options.length > 0) {
          initialVariants[variant.name] = variant.options[0];
        }
      });
      setSelectedVariants(initialVariants);
    } else {
      // Limpiar variantes si el producto no tiene variantes
      setSelectedVariants({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // Solo ejecutar cuando cambia el id del producto

  // Verificar si todas las variantes están seleccionadas
  const allVariantsSelected = product?.variants
    ? product.variants.every((variant) => selectedVariants[variant.name])
    : true;

  const handleVariantChange = (variantName, option) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [variantName]: option,
    }));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (product?.variants && product.variants.length > 0 && !allVariantsSelected) {
      alert('Por favor, selecciona todas las variantes antes de agregar al carrito');
      return;
    }
    addToCart(product, quantity, selectedVariants);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    if (product?.variants && product.variants.length > 0 && !allVariantsSelected) {
      alert('Por favor, selecciona todas las variantes antes de comprar');
      return;
    }
    addToCart(product, quantity, selectedVariants);
    // Navegar al checkout (se implementará después)
    window.location.href = '/checkout';
  };

  const maxQuantity = Math.min(product.stock || 0, 99);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Botón volver */}
      <Link
        to="/productos"
        className="inline-flex items-center gap-2 text-text-light hover:text-primary mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Volver a productos
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Galería de imágenes */}
        <div>
          {/* Imagen principal */}
          <div
            className="relative aspect-square bg-background rounded-lg overflow-hidden mb-4 cursor-pointer"
            onClick={() => setLightboxOpen(true)}
          >
            <img
              src={images[selectedImageIndex]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {isOnOffer && hasDiscount && (
              <div className="absolute top-4 right-4">
                <Badge variant="danger" size="lg">
                  -{discountPercent}%
                </Badge>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImageIndex === index
                      ? 'border-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información del producto */}
        <div>
          {/* Categoría */}
          {category && (
            <Link
              to={`/productos?category=${category.id}`}
              className="inline-block text-sm text-primary hover:underline mb-2"
            >
              {category.name}
            </Link>
          )}

          {/* Nombre */}
          <h1 className="text-3xl font-bold text-text mb-4">{product.name}</h1>

          {/* Precio */}
          <div className="flex items-center gap-4 mb-6">
            {hasDiscount ? (
              <>
                <span className="text-4xl font-bold text-primary">
                  {formatPrice(offerPrice)}
                </span>
                <span className="text-2xl text-text-light line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            {isOutOfStock ? (
              <Badge variant="secondary">{labels.outOfStock}</Badge>
            ) : (
              <>
                <Package size={20} className="text-success" />
                <span className="text-text">
                  {labels.inStock}: <strong>{product.stock}</strong> unidades
                </span>
              </>
            )}
          </div>

          {/* Descripción */}
          {product.description && (
            <div className="mb-6">
              <h3 className="font-semibold text-text mb-2">{labels.description}</h3>
              <p className="text-text-light leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Variantes */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-6 space-y-4">
              <h3 className="font-semibold text-text mb-2">Selecciona las opciones:</h3>
              {product.variants.map((variant) => (
                <div key={variant.name}>
                  <label className="block text-sm font-medium text-text mb-2">
                    {variant.name} *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleVariantChange(variant.name, option)}
                        className={`px-4 py-2 rounded-lg border-2 transition-all ${
                          selectedVariants[variant.name] === option
                            ? 'border-primary bg-primary/10 text-primary font-semibold'
                            : 'border-border bg-surface text-text hover:border-primary/50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Características */}
          {product.features && Object.keys(product.features).length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-text mb-2">{labels.features}</h3>
              <ul className="space-y-2">
                {Object.entries(product.features).map(([key, value]) => (
                  <li key={key} className="flex gap-2 text-text-light">
                    <span className="text-primary">•</span>
                    <span>
                      <strong>{key}:</strong> {value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Selector de cantidad y botones */}
          <div className="border-t border-border pt-6 space-y-4">
            <div className="flex items-center gap-4">
              <label className="font-medium text-text">{labels.quantity}:</label>
              <Input
                type="number"
                min="1"
                max={maxQuantity}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setQuantity(Math.min(Math.max(1, val), maxQuantity));
                }}
                className="w-24"
              />
            </div>

            <div className="flex gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={isOutOfStock || (product?.variants && product.variants.length > 0 && !allVariantsSelected)}
                className="flex-1"
              >
                <ShoppingCart size={20} className="mr-2" />
                {labels.addToCart}
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleBuyNow}
                disabled={isOutOfStock || (product?.variants && product.variants.length > 0 && !allVariantsSelected)}
                className="flex-1"
              >
                {labels.buyNow}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-text mb-6">Productos relacionados</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => {
              const relatedCategory = categoriesService.getById(relatedProduct.categoryId);
              return (
                <ProductCard
                  key={relatedProduct.id}
                  product={{
                    ...relatedProduct,
                    categoryName: relatedCategory?.name,
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300"
            onClick={() => setLightboxOpen(false)}
            aria-label="Cerrar"
          >
            <X size={32} />
          </button>
          <img
            src={images[selectedImageIndex]}
            alt={product.name}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default ProductDetail;

