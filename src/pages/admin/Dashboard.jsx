import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  DollarSign,
  TrendingUp,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { statsService } from '../../services/stats.service';
import { productsService } from '../../services/products.service';
import { ordersService } from '../../services/orders.service';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';

/**
 * Página Dashboard - Panel de control del administrador
 */
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    setLoading(true);
    
    // Obtener estadísticas
    const dashboardStats = statsService.getDashboardStats();
    setStats(dashboardStats);

    // Obtener productos con bajo stock
    const allProducts = productsService.getAll();
    const lowStock = allProducts
      .filter((p) => (p.stock || 0) < 10)
      .sort((a, b) => (a.stock || 0) - (b.stock || 0))
      .slice(0, 5);
    setLowStockProducts(lowStock);

    // Obtener pedidos recientes
    const orders = ordersService.getAll();
    setRecentOrders(orders.slice(0, 5));

    setLoading(false);
  };

  const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Preparar datos para gráfico de ventas diarias
  const salesChartData = stats?.salesByDay?.map((day) => ({
    date: new Date(day.date).toLocaleDateString('es-ES', { weekday: 'short' }),
    ventas: day.revenue,
    ganancia: day.profit,
  })) || [];

  // Preparar datos para gráfico de categorías
  const categoryChartData = stats?.salesByCategory?.slice(0, 5).map((cat) => ({
    name: cat.name,
    value: cat.revenue,
  })) || [];

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // Columnas para tabla de pedidos
  const orderColumns = [
    {
      key: 'id',
      label: 'Pedido',
      render: (value) => `#${value.substring(0, 8)}`,
    },
    {
      key: 'customerName',
      label: 'Cliente',
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (value) => formatDate(value),
    },
    {
      key: 'total',
      label: 'Total',
      render: (value) => formatPrice(value),
    },
    {
      key: 'status',
      label: 'Estado',
      render: (value) => {
        const statusConfig = {
          pending: { name: 'Pendiente', color: '#F59E0B' },
          confirmed: { name: 'Confirmado', color: '#3B82F6' },
          preparing: { name: 'Preparando', color: '#8B5CF6' },
          shipped: { name: 'Enviado', color: '#06B6D4' },
          delivered: { name: 'Entregado', color: '#22C55E' },
          cancelled: { name: 'Cancelado', color: '#EF4444' },
        };
        const config = statusConfig[value] || statusConfig.pending;
        return (
          <Badge variant="primary" style={{ backgroundColor: `${config.color}20`, color: config.color }}>
            {config.name}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      label: 'Acción',
      render: (_, row) => (
        <Link to={`/admin/pedidos/${row.id}`}>
          <Button variant="ghost" size="sm">
            <Eye size={16} className="mr-1" />
            Ver
          </Button>
        </Link>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Productos */}
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Total Productos</p>
                <p className="text-3xl font-bold text-text">{stats?.totalProducts || 0}</p>
                <p className="text-xs text-text-light mt-1">En catálogo</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Package size={32} className="text-primary" />
              </div>
            </div>
          </Card>

          {/* Pedidos Pendientes */}
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Pedidos Pendientes</p>
                <p className="text-3xl font-bold text-text">{stats?.pendingOrders || 0}</p>
                <p className="text-xs text-text-light mt-1">Requieren atención</p>
              </div>
              <div className="p-3 bg-warning/10 rounded-lg">
                <Clock size={32} className="text-warning" />
              </div>
            </div>
          </Card>

          {/* Ventas del Mes */}
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Ventas del Mes</p>
                <p className="text-3xl font-bold text-text">{stats?.totalSales || 0}</p>
                <p className="text-xs text-text-light mt-1">Pedidos completados</p>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <DollarSign size={32} className="text-success" />
              </div>
            </div>
          </Card>

          {/* Ingresos Totales */}
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Ingresos Totales</p>
                <p className="text-3xl font-bold text-text">
                  {formatPrice(stats?.totalRevenue || 0)}
                </p>
                <p className="text-xs text-text-light mt-1">
                  Ganancia: {formatPrice(stats?.totalProfit || 0)}
                </p>
              </div>
              <div className="p-3 bg-accent/10 rounded-lg">
                <TrendingUp size={32} className="text-accent" />
              </div>
            </div>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Ventas Diarias */}
          <Card title="Ventas de los Últimos 7 Días">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatPrice(value)}
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="ventas"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  name="Ventas"
                />
                <Line
                  type="monotone"
                  dataKey="ganancia"
                  stroke="var(--color-success)"
                  strokeWidth={2}
                  name="Ganancia"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Gráfico de Ventas por Categoría */}
          <Card title="Ventas por Categoría">
            {categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatPrice(value)}
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-text-light">
                No hay datos de ventas por categoría
              </div>
            )}
          </Card>
        </div>

        {/* Pedidos Recientes y Productos con Bajo Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pedidos Recientes */}
          <Card
            title="Pedidos Recientes"
            footer={
              <Link to="/admin/pedidos">
                <Button variant="outline" size="sm" className="w-full">
                  Ver todos los pedidos
                </Button>
              </Link>
            }
          >
            {recentOrders.length > 0 ? (
              <Table
                columns={orderColumns}
                data={recentOrders}
                onRowClick={(row) => (window.location.href = `/admin/pedidos/${row.id}`)}
              />
            ) : (
              <p className="text-text-light text-center py-8">
                No hay pedidos recientes
              </p>
            )}
          </Card>

          {/* Productos con Bajo Stock */}
          <Card title="Productos con Bajo Stock">
            {lowStockProducts.length > 0 ? (
              <div className="space-y-3">
                {lowStockProducts.some((p) => (p.stock || 0) === 0) && (
                  <Alert variant="error" dismissible>
                    Hay productos con stock en 0 que requieren atención inmediata
                  </Alert>
                )}
                <div className="space-y-2">
                  {lowStockProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 bg-background rounded-lg border border-border"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text truncate">
                          {product.name}
                        </p>
                        <p
                          className={`text-sm ${
                            (product.stock || 0) === 0
                              ? 'text-danger font-bold'
                              : 'text-warning'
                          }`}
                        >
                          Stock: {product.stock || 0} unidades
                        </p>
                      </div>
                      <Link to={`/admin/productos/${product.id}`}>
                        <Button variant="outline" size="sm">
                          Editar
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
                <Link to="/admin/inventario">
                  <Button variant="outline" size="sm" className="w-full mt-4">
                    Ver inventario completo
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-text-light">
                  Todos los productos tienen stock suficiente
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Top Productos Más Vendidos */}
        <Card title="Top Productos Más Vendidos">
          {stats?.topSellingProducts && stats.topSellingProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {stats.topSellingProducts.map((product, index) => (
                <div
                  key={product.productId}
                  className="bg-background border border-border rounded-lg p-4 text-center"
                >
                  <div className="mb-2">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.productName}
                        className="w-full h-32 object-cover rounded-lg mx-auto"
                      />
                    ) : (
                      <div className="w-full h-32 bg-border rounded-lg flex items-center justify-center">
                        <Package size={32} className="text-text-light" />
                      </div>
                    )}
                  </div>
                  <h4 className="font-semibold text-text mb-1 line-clamp-2 text-sm">
                    {product.productName}
                  </h4>
                  <p className="text-xs text-text-light mb-2">
                    {product.totalSold} vendidos
                  </p>
                  <p className="text-sm font-bold text-primary">
                    {formatPrice(product.totalRevenue)}
                  </p>
                  <div className="mt-2">
                    <Badge variant="primary" size="sm">
                      #{index + 1}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-light text-center py-8">
              No hay datos de productos vendidos
            </p>
          )}
        </Card>
    </div>
  );
};

export default Dashboard;

