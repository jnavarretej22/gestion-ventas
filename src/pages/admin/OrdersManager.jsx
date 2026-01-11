import { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  MessageCircle,
  Download,
  CheckCircle,
  Clock,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import { ordersService } from '../../services/orders.service';
import { salesService } from '../../services/sales.service';
import { productsService } from '../../services/products.service';
import { useStore } from '../../hooks/useStore';
import { useToast } from '../../components/ui/ToastContainer';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Tabs from '../../components/ui/Tabs';
import Dropdown from '../../components/ui/Dropdown';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';

/**
 * Página OrdersManager - Gestión de pedidos (ADMIN)
 */
const OrdersManager = () => {
  const { orderStatuses, contact, labels, paymentMethods } = useStore();
  const { success, error } = useToast();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, selectedStatus, searchQuery, startDate, endDate]);

  const loadOrders = () => {
    setLoading(true);
    const allOrders = ordersService.getAll();
    setOrders(allOrders);
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...orders];

    // Filtro por estado
    if (selectedStatus !== 'all') {
      filtered = filtered.filter((o) => o.status === selectedStatus);
    }

    // Filtro por búsqueda
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.id.toLowerCase().includes(query) ||
          o.customerName?.toLowerCase().includes(query) ||
          o.customerEmail?.toLowerCase().includes(query) ||
          o.customerPhone?.toLowerCase().includes(query)
      );
    }

    // Filtro por fecha
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      filtered = filtered.filter((o) => {
        const orderDate = new Date(o.createdAt);
        orderDate.setHours(0, 0, 0, 0);
        return orderDate >= start;
      });
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((o) => {
        const orderDate = new Date(o.createdAt);
        return orderDate <= end;
      });
    }

    // Ordenar por fecha (más recientes primero)
    filtered.sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    setFilteredOrders(filtered);
  };

  const handleViewDetail = (order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const handleChangeStatus = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setIsStatusModalOpen(true);
  };

  const confirmStatusChange = () => {
    if (!selectedOrder || !newStatus) return;

    // Si el nuevo estado es "delivered" y el actual no lo es
    if (newStatus === 'delivered' && selectedOrder.status !== 'delivered') {
      if (
        !window.confirm(
          '¿Marcar como entregado? Esto registrará una venta automáticamente.'
        )
      ) {
        return;
      }
    }

    try {
      ordersService.updateStatus(selectedOrder.id, newStatus);
      loadOrders();
      setIsStatusModalOpen(false);
      setSelectedOrder(null);
      setIsDetailModalOpen(false);

      // Mostrar mensaje de éxito
      if (newStatus === 'delivered') {
        success('Pedido marcado como entregado. Venta registrada automáticamente.');
      } else {
        success('Estado del pedido actualizado correctamente');
      }
    } catch (err) {
      error('Error al actualizar el estado: ' + (err.message || 'Error desconocido'));
    }
  };

  const handleWhatsApp = (order) => {
    if (!contact.whatsapp || !order.customerPhone) return;

    const message = encodeURIComponent(
      `Hola ${order.customerName}, te contactamos desde ${labels.store?.name || 'la tienda'} sobre tu pedido #${order.id.substring(0, 8)}.`
    );
    window.open(
      `https://wa.me/${order.customerPhone}?text=${message}`,
      '_blank'
    );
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status) => {
    return (
      orderStatuses.find((s) => s.id === status) || {
        id: status,
        name: status,
        color: '#64748B',
      }
    );
  };

  const getStatusHistory = (order) => {
    // Simular historial de estados (en producción vendría del backend)
    const history = [
      {
        status: 'pending',
        date: order.createdAt,
        label: 'Pedido creado',
      },
    ];

    if (order.status !== 'pending') {
      history.push({
        status: order.status,
        date: order.updatedAt || order.createdAt,
        label: `Cambiado a ${getStatusConfig(order.status).name}`,
      });
    }

    return history;
  };

  // Columnas de la tabla
  const columns = [
    {
      key: 'id',
      label: 'Pedido',
      render: (value) => (
        <span className="font-mono text-sm">#{value.substring(0, 8)}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (value) => formatDate(value),
    },
    {
      key: 'customerName',
      label: 'Cliente',
    },
    {
      key: 'customerPhone',
      label: 'Teléfono',
      render: (value) => value || '-',
    },
    {
      key: 'items',
      label: 'Items',
      render: (_, row) => (
        <span>{row.items?.length || 0} producto(s)</span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (value) => (
        <span className="font-semibold text-primary">{formatPrice(value)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Estado',
      render: (value) => {
        const config = getStatusConfig(value);
        return (
          <Badge
            variant="primary"
            style={{ backgroundColor: `${config.color}20`, color: config.color }}
          >
            {config.name}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (_, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetail(row)}
            className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
            aria-label="Ver detalle"
          >
            <Eye size={18} />
          </button>
          <Dropdown
            trigger={
              <button className="p-1 text-text-light hover:text-text hover:bg-background rounded transition-colors">
                ⋮
              </button>
            }
            items={[
              {
                id: 'change-status',
                label: 'Cambiar estado',
                onClick: () => handleChangeStatus(row),
              },
              {
                id: 'whatsapp',
                label: 'Contactar por WhatsApp',
                icon: <MessageCircle size={16} />,
                onClick: () => handleWhatsApp(row),
                divider: !contact.whatsapp,
              },
            ]}
          />
        </div>
      ),
    },
  ];

  // Tabs para filtros de estado
  const statusTabs = [
    { id: 'all', label: 'Todos' },
    ...orderStatuses.map((status) => ({
      id: status.id,
      label: status.name,
    })),
  ];

  return (
    <div className="space-y-6">
        {/* Información */}
        <div>
          <p className="text-text-light">
            {filteredOrders.length} pedido{filteredOrders.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Filtros */}
        <Card>
          <div className="space-y-4">
            {/* Tabs de estado */}
            <div>
              <Tabs
                tabs={statusTabs.map((tab) => ({
                  id: tab.id,
                  label: tab.label,
                  content: null,
                }))}
                defaultTab={selectedStatus}
                onChange={(tabId) => setSelectedStatus(tabId)}
              />
            </div>

            {/* Buscador y filtros de fecha */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                type="text"
                placeholder="Buscar por pedido o cliente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search size={18} />}
              />
              <Input
                type="date"
                label="Fecha desde"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                type="date"
                label="Fecha hasta"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Tabla de pedidos */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <Card>
            <Table
              columns={columns}
              data={filteredOrders}
              emptyMessage="No se encontraron pedidos"
              onRowClick={(row) => handleViewDetail(row)}
            />
          </Card>
        )}

        {/* Modal de Detalle de Pedido */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedOrder(null);
          }}
          title={`Pedido #${selectedOrder?.id.substring(0, 8)}`}
          size="xl"
        >
          {selectedOrder && (
            <div className="space-y-6">
              {/* Información del pedido */}
              <div>
                <h3 className="font-semibold text-text mb-3">
                  Información del Pedido
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-text-light">Número:</span>
                    <p className="font-mono font-semibold">{selectedOrder.id}</p>
                  </div>
                  <div>
                    <span className="text-text-light">Fecha y hora:</span>
                    <p>{formatDate(selectedOrder.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-text-light">Estado actual:</span>
                    <div className="mt-1">
                      <Badge
                        variant="primary"
                        style={{
                          backgroundColor: `${getStatusConfig(selectedOrder.status).color}20`,
                          color: getStatusConfig(selectedOrder.status).color,
                        }}
                      >
                        {getStatusConfig(selectedOrder.status).name}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <span className="text-text-light">Método de pago:</span>
                    <p>
                      {selectedOrder.paymentMethod
                        ? paymentMethods?.find((pm) => pm.id === selectedOrder.paymentMethod)
                            ?.name || selectedOrder.paymentMethod
                        : '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Información del cliente */}
              <div>
                <h3 className="font-semibold text-text mb-3">
                  Información del Cliente
                </h3>
                <div className="bg-background rounded-lg p-4 space-y-2 text-sm">
                  <div>
                    <span className="text-text-light">Nombre:</span>{' '}
                    <span className="font-medium">{selectedOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-text-light">Teléfono:</span>{' '}
                    <span>{selectedOrder.customerPhone || '-'}</span>
                  </div>
                  <div>
                    <span className="text-text-light">Email:</span>{' '}
                    <span>{selectedOrder.customerEmail || '-'}</span>
                  </div>
                  <div>
                    <span className="text-text-light">Dirección:</span>{' '}
                    <span>{selectedOrder.customerAddress || '-'}</span>
                  </div>
                  {selectedOrder.customerCity && (
                    <div>
                      <span className="text-text-light">Ciudad:</span>{' '}
                      <span>{selectedOrder.customerCity}</span>
                    </div>
                  )}
                  {selectedOrder.notes && (
                    <div>
                      <span className="text-text-light">Notas:</span>{' '}
                      <span>{selectedOrder.notes}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Productos del pedido */}
              <div>
                <h3 className="font-semibold text-text mb-3">Productos</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-2">Imagen</th>
                        <th className="text-left p-2">Producto</th>
                        <th className="text-right p-2">Cantidad</th>
                        <th className="text-right p-2">Precio</th>
                        <th className="text-right p-2">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items?.map((item, index) => {
                        const product = productsService.getById(item.productId);
                        return (
                          <tr key={index} className="border-b border-border">
                            <td className="p-2">
                              {product?.image ? (
                                <img
                                  src={product.image}
                                  alt={item.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-background rounded flex items-center justify-center">
                                  <Package size={20} className="text-text-light" />
                                </div>
                              )}
                            </td>
                            <td className="p-2">
                              <p className="font-medium">{item.name}</p>
                              {item.selectedVariants && Object.keys(item.selectedVariants).length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {Object.entries(item.selectedVariants).map(([variantName, option]) => (
                                    <span
                                      key={variantName}
                                      className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded"
                                    >
                                      {variantName}: {option}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="p-2 text-right">{item.quantity}</td>
                            <td className="p-2 text-right">
                              {formatPrice(item.price)}
                            </td>
                            <td className="p-2 text-right font-semibold">
                              {formatPrice(item.price * item.quantity)}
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
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.shipping > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-light">Envío:</span>
                      <span>{formatPrice(selectedOrder.shipping)}</span>
                    </div>
                  )}
                  {selectedOrder.tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-text-light">Impuesto:</span>
                      <span>{formatPrice(selectedOrder.tax)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                    <span>Total:</span>
                    <span className="text-primary">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Historial de estados */}
              <div>
                <h3 className="font-semibold text-text mb-3">Historial de Estados</h3>
                <div className="space-y-3">
                  {getStatusHistory(selectedOrder).map((history, index) => {
                    const config = getStatusConfig(history.status);
                    return (
                      <div key={index} className="flex items-start gap-3">
                        <div
                          className="w-2 h-2 rounded-full mt-2"
                          style={{ backgroundColor: config.color }}
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{history.label}</p>
                          <p className="text-xs text-text-light">
                            {formatDate(history.date)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-3 pt-4 border-t border-border">
                <Button
                  variant="primary"
                  onClick={() => handleChangeStatus(selectedOrder)}
                  className="flex-1"
                >
                  Cambiar Estado
                </Button>
                {contact.whatsapp && selectedOrder.customerPhone && (
                  <Button
                    variant="outline"
                    onClick={() => handleWhatsApp(selectedOrder)}
                    className="flex-1"
                  >
                    <MessageCircle size={18} className="mr-2" />
                    WhatsApp
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => window.print()}
                  className="flex-1"
                >
                  <Download size={18} className="mr-2" />
                  Imprimir
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Modal de Cambio de Estado */}
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => {
            setIsStatusModalOpen(false);
            setSelectedOrder(null);
            setNewStatus('');
          }}
          title="Cambiar Estado del Pedido"
          size="md"
        >
          {selectedOrder && (
            <div className="space-y-4">
              {newStatus === 'delivered' && selectedOrder.status !== 'delivered' && (
                <Alert variant="info">
                  <p className="text-sm">
                    Al marcar este pedido como entregado, se creará
                    automáticamente un registro de venta con la ganancia calculada.
                  </p>
                </Alert>
              )}

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  Nuevo Estado
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {orderStatuses.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="primary"
                  onClick={confirmStatusChange}
                  className="flex-1"
                >
                  Confirmar Cambio
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsStatusModalOpen(false);
                    setSelectedOrder(null);
                    setNewStatus('');
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </Modal>
    </div>
  );
};

export default OrdersManager;

