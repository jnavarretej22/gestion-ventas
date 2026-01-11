import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  Package,
  Download,
  Eye,
  Calendar,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { salesService } from '../../services/sales.service';
import { ordersService } from '../../services/orders.service';
import { productsService } from '../../services/products.service';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Spinner from '../../components/ui/Spinner';

/**
 * Página SalesManager - Gestión de ventas (ADMIN)
 * Las ventas se crean automáticamente cuando un pedido se marca como entregado
 */
const SalesManager = () => {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30); // Últimos 30 días por defecto
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadSales();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [sales, startDate, endDate, minAmount, maxAmount]);

  const loadSales = () => {
    setLoading(true);
    const allSales = salesService.getAll();
    setSales(allSales);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...sales];

    // Filtro por fecha
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      filtered = filtered.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        saleDate.setHours(0, 0, 0, 0);
        return saleDate >= start;
      });
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        return saleDate <= end;
      });
    }

    // Filtro por rango de monto
    if (minAmount) {
      filtered = filtered.filter((sale) => sale.total >= parseFloat(minAmount));
    }

    if (maxAmount) {
      filtered = filtered.filter((sale) => sale.total <= parseFloat(maxAmount));
    }

    // Ordenar por fecha (más recientes primero)
    filtered.sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    setFilteredSales(filtered);
    setCurrentPage(1);
  };

  const handleViewDetail = (sale) => {
    setSelectedSale(sale);
    setIsDetailModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = [
      'Venta',
      'Pedido',
      'Fecha',
      'Cliente',
      'Total',
      'Costo',
      'Ganancia',
    ];

    const rows = filteredSales.map((sale) => [
      sale.id.substring(0, 8),
      sale.orderId ? sale.orderId.substring(0, 8) : '-',
      formatDate(sale.createdAt),
      sale.customerName || '-',
      sale.total.toFixed(2),
      (sale.total - sale.profit).toFixed(2),
      sale.profit.toFixed(2),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ventas_${startDate}_${endDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatPrice = (price) => {
    return `$${price?.toFixed(2) || '0.00'}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calcular estadísticas
  const stats = {
    totalSales: filteredSales.length,
    totalRevenue: filteredSales.reduce((sum, s) => sum + (s.total || 0), 0),
    totalProfit: filteredSales.reduce((sum, s) => sum + (s.profit || 0), 0),
    averageTicket:
      filteredSales.length > 0
        ? filteredSales.reduce((sum, s) => sum + (s.total || 0), 0) /
          filteredSales.length
        : 0,
  };

  // Preparar datos para gráfico
  const chartData = [];
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    for (let i = 0; i < days; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      date.setHours(0, 0, 0, 0);

      const daySales = filteredSales.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        saleDate.setHours(0, 0, 0, 0);
        return saleDate.getTime() === date.getTime();
      });

      chartData.push({
        date: date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
        ingresos: daySales.reduce((sum, s) => sum + (s.total || 0), 0),
        ganancia: daySales.reduce((sum, s) => sum + (s.profit || 0), 0),
      });
    }
  }

  // Paginación
  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSales = filteredSales.slice(startIndex, startIndex + itemsPerPage);

  // Totales de la página actual
  const pageTotals = {
    total: paginatedSales.reduce((sum, s) => sum + (s.total || 0), 0),
    profit: paginatedSales.reduce((sum, s) => sum + (s.profit || 0), 0),
  };

  // Columnas de la tabla
  const columns = [
    {
      key: 'id',
      label: 'Venta',
      render: (value) => (
        <span className="font-mono text-sm">#{value.substring(0, 8)}</span>
      ),
    },
    {
      key: 'orderId',
      label: 'Pedido',
      render: (value) => {
        if (!value) return '-';
        return (
          <Link
            to={`/admin/pedidos/${value}`}
            className="text-primary hover:underline font-mono text-sm"
          >
            #{value.substring(0, 8)}
          </Link>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (value) => formatDate(value),
    },
    {
      key: 'customerName',
      label: 'Cliente',
      render: (value) => value || '-',
    },
    {
      key: 'total',
      label: 'Total',
      render: (value) => (
        <span className="font-semibold text-primary">{formatPrice(value)}</span>
      ),
    },
    {
      key: 'cost',
      label: 'Costo',
      render: (_, row) => formatPrice((row.total || 0) - (row.profit || 0)),
    },
    {
      key: 'profit',
      label: 'Ganancia',
      render: (value) => (
        <span className="font-semibold text-success">{formatPrice(value)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, row) => (
        <button
          onClick={() => handleViewDetail(row)}
          className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
          aria-label="Ver detalle"
        >
          <Eye size={18} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
        {/* Información y acciones */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-text-light">
              {filteredSales.length} venta{filteredSales.length !== 1 ? 's' : ''} en el período
            </p>
          </div>
          <Button variant="outline" onClick={handleExportCSV}>
            <Download size={20} className="mr-2" />
            Exportar CSV
          </Button>
        </div>

        {/* Filtros */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              type="date"
              label="Fecha desde"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              icon={<Calendar size={18} />}
            />
            <Input
              type="date"
              label="Fecha hasta"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              icon={<Calendar size={18} />}
            />
            <Input
              type="number"
              label="Monto mínimo"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
            <Input
              type="number"
              label="Monto máximo"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Total de Ventas</p>
                <p className="text-3xl font-bold text-text">{stats.totalSales}</p>
                <p className="text-xs text-text-light mt-1">En el período</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Package size={32} className="text-primary" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Ingresos Totales</p>
                <p className="text-3xl font-bold text-text">
                  {formatPrice(stats.totalRevenue)}
                </p>
                <p className="text-xs text-text-light mt-1">Suma de totales</p>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <DollarSign size={32} className="text-success" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Ganancia Total</p>
                <p className="text-3xl font-bold text-text">
                  {formatPrice(stats.totalProfit)}
                </p>
                <p className="text-xs text-text-light mt-1">Suma de ganancias</p>
              </div>
              <div className="p-3 bg-accent/10 rounded-lg">
                <TrendingUp size={32} className="text-accent" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-light mb-1">Ticket Promedio</p>
                <p className="text-3xl font-bold text-text">
                  {formatPrice(stats.averageTicket)}
                </p>
                <p className="text-xs text-text-light mt-1">Por venta</p>
              </div>
              <div className="p-3 bg-warning/10 rounded-lg">
                <DollarSign size={32} className="text-warning" />
              </div>
            </div>
          </Card>
        </div>

        {/* Gráfico */}
        {chartData.length > 0 && (
          <Card title="Ventas por Día">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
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
                  dataKey="ingresos"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  name="Ingresos"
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
        )}

        {/* Tabla de Ventas */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <Card>
              <Table
                columns={columns}
                data={paginatedSales}
                emptyMessage="No se encontraron ventas en el período seleccionado"
              />
            </Card>

            {/* Totales y Paginación */}
            <div className="space-y-4">
              {/* Totales */}
              <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-text mb-3">
                      Totales de la Página Actual
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-light">Total:</span>
                        <span className="font-semibold text-text">
                          {formatPrice(pageTotals.total)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-light">Ganancia:</span>
                        <span className="font-semibold text-success">
                          {formatPrice(pageTotals.profit)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-text mb-3">
                      Totales del Período
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-light">Total:</span>
                        <span className="font-semibold text-text">
                          {formatPrice(stats.totalRevenue)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-light">Ganancia:</span>
                        <span className="font-semibold text-success">
                          {formatPrice(stats.totalProfit)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Paginación */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-text-light">
                    Mostrando {startIndex + 1} -{' '}
                    {Math.min(startIndex + itemsPerPage, filteredSales.length)} de{' '}
                    {filteredSales.length} ventas
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <span className="flex items-center px-4 text-sm text-text">
                      Página {currentPage} de {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Modal de Detalle de Venta */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedSale(null);
          }}
          title={`Venta #${selectedSale?.id.substring(0, 8)}`}
          size="xl"
        >
          {selectedSale && (
            <div className="space-y-6">
              {/* Información de la venta */}
              <div>
                <h3 className="font-semibold text-text mb-3">
                  Información de la Venta
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-text-light">Número:</span>
                    <p className="font-mono font-semibold">{selectedSale.id}</p>
                  </div>
                  <div>
                    <span className="text-text-light">Fecha y hora:</span>
                    <p>{formatDateTime(selectedSale.createdAt)}</p>
                  </div>
                  {selectedSale.orderId && (
                    <div>
                      <span className="text-text-light">Pedido original:</span>
                      <p>
                        <Link
                          to={`/admin/pedidos/${selectedSale.orderId}`}
                          className="text-primary hover:underline font-mono"
                        >
                          #{selectedSale.orderId.substring(0, 8)}
                        </Link>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Información del cliente */}
              <div>
                <h3 className="font-semibold text-text mb-3">Cliente</h3>
                <div className="bg-background rounded-lg p-4 space-y-2 text-sm">
                  <div>
                    <span className="text-text-light">Nombre:</span>{' '}
                    <span className="font-medium">
                      {selectedSale.customerName || '-'}
                    </span>
                  </div>
                  {selectedSale.customerEmail && (
                    <div>
                      <span className="text-text-light">Email:</span>{' '}
                      <span>{selectedSale.customerEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Productos vendidos */}
              <div>
                <h3 className="font-semibold text-text mb-3">
                  Productos Vendidos
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-2">Producto</th>
                        <th className="text-right p-2">Cantidad</th>
                        <th className="text-right p-2">Precio Venta</th>
                        <th className="text-right p-2">Costo</th>
                        <th className="text-right p-2">Ganancia</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.items?.map((item, index) => {
                        const costPrice = item.costPrice || 0;
                        const itemProfit = (item.price - costPrice) * item.quantity;
                        return (
                          <tr key={index} className="border-b border-border">
                            <td className="p-2">
                              <p className="font-medium">{item.name}</p>
                            </td>
                            <td className="p-2 text-right">{item.quantity}</td>
                            <td className="p-2 text-right">
                              {formatPrice(item.price)}
                            </td>
                            <td className="p-2 text-right text-text-light">
                              {formatPrice(costPrice)}
                            </td>
                            <td className="p-2 text-right font-semibold text-success">
                              {formatPrice(itemProfit)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Resumen financiero */}
              <div>
                <h3 className="font-semibold text-text mb-3">Resumen Financiero</h3>
                <div className="bg-background rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-light">Subtotal:</span>
                    <span>{formatPrice(selectedSale.subtotal)}</span>
                  </div>
                  {selectedSale.shipping > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-light">Envío:</span>
                      <span>{formatPrice(selectedSale.shipping)}</span>
                    </div>
                  )}
                  {selectedSale.tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-light">Impuesto:</span>
                      <span>{formatPrice(selectedSale.tax)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm pt-2 border-t border-border">
                    <span className="text-text-light">Costo Total:</span>
                    <span className="text-text-light">
                      {formatPrice(selectedSale.total - selectedSale.profit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                    <span>Total:</span>
                    <span className="text-primary">
                      {formatPrice(selectedSale.total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-success">
                    <span className="text-success">Ganancia:</span>
                    <span className="text-success">
                      {formatPrice(selectedSale.profit)}
                    </span>
                  </div>
                </div>
              </div>

              {selectedSale.notes && (
                <div>
                  <h3 className="font-semibold text-text mb-2">Notas</h3>
                  <p className="text-sm text-text-light">{selectedSale.notes}</p>
                </div>
              )}
            </div>
          )}
        </Modal>
    </div>
  );
};

export default SalesManager;

