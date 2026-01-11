import { useLocation } from 'react-router-dom';
import { useStore } from '../../hooks/useStore';
import Sidebar from './Sidebar';

/**
 * Layout para las páginas de administración
 * Incluye Sidebar y Header con título
 */
const AdminLayout = ({ children }) => {
  const { labels } = useStore();
  const location = useLocation();

  // Obtener título de la página actual
  const getPageTitle = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 1 && paths[0] === 'admin') {
      return labels.dashboard || 'Panel de Control';
    }
    if (paths.length > 1) {
      const page = paths[1];
      const pageLabels = {
        productos: labels.products,
        categorias: labels.categories,
        pedidos: labels.orders,
        ventas: labels.sales,
        compras: labels.purchases,
        inventario: labels.inventory,
        configuracion: labels.settings,
      };
      return pageLabels[page] || page.charAt(0).toUpperCase() + page.slice(1);
    }
    return 'Panel de Control';
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-surface border-b border-border px-6 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-text">{getPageTitle()}</h1>
          </div>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

