import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * Componente Navbar para la tienda pública
 * Incluye logo, menú de navegación, buscador, carrito y login
 */
const Navbar = () => {
  const { store, labels, contact } = useStore();
  const { getTotalItems } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartItemsCount = getTotalItems();

  // Detectar scroll para hacer sticky
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/productos?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const menuItems = [
    { path: '/', label: labels.home },
    { path: '/productos', label: labels.products },
    { path: '/categorias', label: labels.categories },
    ...(store.features?.enableOffers ? [{ path: '/ofertas', label: labels.offers }] : []),
    { path: '/nosotros', label: labels.about },
    { path: '/contacto', label: labels.contact },
  ];

  return (
    <nav
      className={`sticky top-0 z-40 bg-surface border-b border-border transition-all duration-200 ${
        isScrolled ? 'shadow-md' : 'shadow-sm'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="h-10 w-auto"
              />
            ) : (
              <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
                {store.name.charAt(0)}
              </div>
            )}
            <span className="font-bold text-lg text-text hidden sm:block">
              {store.name}
            </span>
          </Link>

          {/* Buscador - Desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <Input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-text-light hover:text-primary transition-colors"
                aria-label="Buscar"
              >
                <Search size={20} />
              </button>
            </div>
          </form>

          {/* Menú Desktop */}
          <div className="hidden lg:flex items-center gap-6">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-sm font-medium text-text hover:text-primary transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Acciones - Desktop */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/carrito"
              className="relative p-2 text-text hover:text-primary transition-colors"
              aria-label={labels.cart}
            >
              <ShoppingCart size={22} />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-danger text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemsCount > 9 ? '9+' : cartItemsCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <Link
                to="/perfil"
                className="flex items-center gap-2 text-sm text-text hover:text-primary transition-colors"
              >
                <User size={20} />
                <span className="hidden lg:inline">{user?.name || 'Perfil'}</span>
              </Link>
            ) : (
              <Link to="/login">
                <Button size="sm" variant="outline">
                  {labels.login || 'Iniciar sesión'}
                </Button>
              </Link>
            )}
          </div>

          {/* Botón menú móvil */}
          <button
            className="md:hidden p-2 text-text hover:text-primary transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menú"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Menú móvil */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4 space-y-4">
            {/* Buscador móvil */}
            <form onSubmit={handleSearch} className="px-2">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Buscar productos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-text-light hover:text-primary transition-colors"
                  aria-label="Buscar"
                >
                  <Search size={20} />
                </button>
              </div>
            </form>

            {/* Enlaces móvil */}
            <div className="space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block px-4 py-2 text-text hover:bg-background transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Acciones móvil */}
            <div className="px-4 pt-4 border-t border-border space-y-2">
              <Link
                to="/carrito"
                className="flex items-center justify-between p-2 text-text hover:bg-background transition-colors rounded-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="flex items-center gap-2">
                  <ShoppingCart size={20} />
                  {labels.cart}
                </span>
                {cartItemsCount > 0 && (
                  <span className="bg-danger text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {cartItemsCount > 9 ? '9+' : cartItemsCount}
                  </span>
                )}
              </Link>

              {isAuthenticated ? (
                <Link
                  to="/perfil"
                  className="flex items-center gap-2 p-2 text-text hover:bg-background transition-colors rounded-lg"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <User size={20} />
                  <span>{user?.name || 'Perfil'}</span>
                </Link>
              ) : (
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button size="sm" variant="primary" className="w-full">
                    {labels.login || 'Iniciar sesión'}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

