import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ProductGrid from '../../components/products/ProductGrid';
import { useState, useEffect } from 'react';

/**
 * Página Home - Página principal de la tienda
 */
const Home = () => {
  const { store, labels, contact, features } = useStore();
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const allCategories = categoriesService.getAll();
    setCategories(allCategories.slice(0, 6)); // Máximo 6 categorías destacadas

    const allOffers = productsService.getOffers();
    setOffers(allOffers.slice(0, 8)); // Máximo 8 ofertas

    const allProducts = productsService.getAll();
    setFeaturedProducts(allProducts.slice(0, 8)); // Últimos 8 productos
  }, []);

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(
      `Hola, me interesa conocer más sobre ${store.name}`
    );
    window.open(
      `https://wa.me/${contact.whatsapp}?text=${message}`,
      '_blank'
    );
  };

  return (
    <>
      {/* Hero Section */}
      <section
        className="relative py-20 px-4 text-center text-white"
        style={{
          background: `linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)`,
        }}
      >
        <div className="container mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">{store.name}</h1>
          {store.slogan && (
            <p className="text-xl md:text-2xl mb-8 opacity-90">{store.slogan}</p>
          )}
          <Link to="/productos">
            <Button variant="outline" size="lg" className="bg-white text-primary hover:bg-white/90">
              Ver productos
            </Button>
          </Link>
        </div>
      </section>

      {/* Categorías destacadas */}
      {categories.length > 0 && (
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-text mb-8 text-center">
              {labels.categories}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/categorias/${category.id}`}
                  className="block"
                >
                  <Card hoverable className="text-center">
                    <div className="text-4xl mb-2">{category.icon || '📦'}</div>
                    <h3 className="font-semibold text-text">{category.name}</h3>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ofertas */}
      {features.enableOffers && offers.length > 0 && (
        <section className="py-12 bg-surface">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-text">{labels.offers}</h2>
              <Link to="/ofertas">
                <Button variant="outline">Ver todas las ofertas</Button>
              </Link>
            </div>
            <ProductGrid products={offers} />
          </div>
        </section>
      )}

      {/* Productos destacados */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-text">Productos destacados</h2>
            <Link to="/productos">
              <Button variant="outline">Ver todos</Button>
            </Link>
          </div>
          <ProductGrid products={featuredProducts} />
        </div>
      </section>

      {/* Banner de WhatsApp flotante */}
      {features.enableWhatsappButton && contact.whatsapp && (
        <button
          onClick={handleWhatsAppClick}
          className="fixed bottom-6 right-6 z-50 bg-success text-white p-4 rounded-full shadow-lg hover:bg-success/90 transition-colors flex items-center gap-2"
          aria-label="Contactar por WhatsApp"
        >
          <MessageCircle size={24} />
          <span className="hidden md:inline">WhatsApp</span>
        </button>
      )}
    </>
  );
};

export default Home;

