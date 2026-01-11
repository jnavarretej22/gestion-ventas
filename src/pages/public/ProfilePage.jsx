import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, User, LogOut, Settings, ShoppingBag, Package } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useAuth } from '../../hooks/useAuth';
import { ordersService } from '../../services/orders.service';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useState, useEffect } from 'react';

/**
 * Página ProfilePage - Perfil del usuario
 */
const ProfilePage = () => {
  const { labels, business, orderStatuses } = useStore();
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [userOrders, setUserOrders] = useState([]);

  useEffect(() => {
    if (user?.email) {
      // Buscar pedidos por email del cliente
      const allOrders = ordersService.getAll();
      const userOrders = allOrders.filter(
        (order) => order.customerEmail === user.email
      );
      setUserOrders(userOrders.slice(0, 5)); // Últimos 5 pedidos
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatPrice = (price) => {
    return `${business.currencySymbol || '$'}${price?.toFixed(2) || '0.00'}`;
  };

  const getStatusConfig = (status) => {
    const statusConfig = orderStatuses.find((s) => s.id === status);
    return statusConfig || { name: status, color: '#64748B' };
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-text-light mb-4">No hay sesión activa</p>
        <Link to="/login">
          <Button variant="primary">Iniciar sesión</Button>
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
        <span className="text-text">Mi Perfil</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Información del usuario */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
                <User size={40} className="text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-text mb-2">
                {user.name || user.email}
              </h2>
              {isAdmin && (
                <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-2">
                  Administrador
                </span>
              )}
              <p className="text-text-light">{user.email}</p>
            </div>

            <div className="space-y-3">
              {isAdmin && (
                <Link to="/admin">
                  <Button variant="primary" className="w-full" size="lg">
                    <Settings size={20} className="mr-2" />
                    Panel de Administración
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={handleLogout}
              >
                <LogOut size={20} className="mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </Card>
        </div>

        {/* Pedidos recientes */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                <ShoppingBag size={24} />
                Mis Pedidos
              </h2>
              {userOrders.length > 0 && (
                <Link to="/pedidos">
                  <Button variant="outline" size="sm">
                    Ver todos
                  </Button>
                </Link>
              )}
            </div>

            {userOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package size={64} className="text-text-light opacity-30 mx-auto mb-4" />
                <p className="text-text-light mb-4">No tienes pedidos aún</p>
                <Link to="/productos">
                  <Button variant="primary">Ver productos</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {userOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-text">
                          Pedido #{order.id.substring(0, 8)}
                        </p>
                        <p className="text-sm text-text-light">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary text-lg">
                          {formatPrice(order.total)}
                        </p>
                        <Badge
                          variant="primary"
                          style={{
                            backgroundColor: `${getStatusConfig(order.status).color}20`,
                            color: getStatusConfig(order.status).color,
                          }}
                        >
                          {getStatusConfig(order.status).name}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-text-light">
                        {order.items?.length || 0} producto(s)
                      </p>
                      <Link
                        to={`/pedido-confirmado/${order.id}`}
                        className="text-sm text-primary hover:underline"
                      >
                        Ver detalle
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

