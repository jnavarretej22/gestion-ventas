import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  TrendingUp,
  ShoppingCart,
  Warehouse,
  Settings,
  Menu,
  X,
  Store,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { ordersService } from '../../services/orders.service';

/**
 * Componente Sidebar para el panel de administración
 */
const Sidebar = () => {
  const { store, labels } = useStore();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  useEffect(() => {
    const pendingOrders = ordersService.getByStatus('pending');
    setPendingOrdersCount(pendingOrders.length);
  }, []);

  const menuItems = [
    {
      path: '/admin',
      label: labels.dashboard,
      icon: LayoutDashboard,
    },
    {
      path: '/admin/productos',
      label: labels.products,
      icon: Package,
    },
    {
      path: '/admin/categorias',
      label: labels.categories,
      icon: FolderTree,
    },
    {
      path: '/admin/pedidos',
      label: labels.orders,
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : null,
    },
    {
      path: '/admin/ventas',
      label: labels.sales,
      icon: TrendingUp,
    },
    {
      path: '/admin/compras',
      label: labels.purchases,
      icon: ShoppingCart,
    },
    {
      path: '/admin/inventario',
      label: labels.inventory,
      icon: Warehouse,
    },
    {
      path: '/admin/configuracion',
      label: labels.settings,
      icon: Settings,
    },
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Botón móvil */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-surface border border-border rounded-lg shadow-md text-text hover:bg-background transition-colors"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Menú"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay móvil */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative lg:block inset-y-0 left-0 z-40 w-64 bg-surface border-r border-border ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } transition-transform duration-300`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-4 border-b border-border">
            {store.logo ? (
              <img
                src={store.logo}
                alt={store.name}
                className="h-10 w-auto"
              />
            ) : (
              <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                {store.name.charAt(0)}
              </div>
            )}
            <div>
              <h2 className="font-bold text-text">{store.name}</h2>
              <p className="text-xs text-text-light">Admin</p>
            </div>
          </div>

          {/* Menú */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        active
                          ? 'bg-primary text-white'
                          : 'text-text-light hover:bg-background hover:text-text'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className="ml-auto bg-danger text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {item.badge > 9 ? '9+' : item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer del sidebar */}
          <div className="px-6 py-4 border-t border-border space-y-3">
            <Link
              to="/"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors bg-accent/10 text-accent hover:bg-accent/20 font-medium"
            >
              <Store size={20} />
              <span>Ir a la tienda</span>
            </Link>
            <p className="text-xs text-text-light text-center">
              Panel de Administración
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

