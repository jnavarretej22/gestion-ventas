import { storage } from './storage';
import { salesService } from './sales.service';

const STORAGE_PREFIX = 'orders_';

/**
 * Servicio para gestionar pedidos
 */
export const ordersService = {
  /**
   * Obtener todos los pedidos
   * @returns {Array} Lista de pedidos
   */
  getAll() {
    const orders = storage.getAll(STORAGE_PREFIX);
    return orders
      .map((item) => item.value)
      .sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  },

  /**
   * Obtener un pedido por ID
   * @param {string} id - ID del pedido
   * @returns {Object|null} Pedido o null
   */
  getById(id) {
    return storage.get(`${STORAGE_PREFIX}${id}`);
  },

  /**
   * Obtener pedidos por estado
   * @param {string} status - Estado del pedido
   * @returns {Array} Lista de pedidos
   */
  getByStatus(status) {
    return this.getAll().filter((order) => order.status === status);
  },

  /**
   * Obtener pedidos por cliente
   * @param {string} customerId - ID del cliente
   * @returns {Array} Lista de pedidos
   */
  getByCustomer(customerId) {
    return this.getAll().filter((order) => order.customerId === customerId);
  },

  /**
   * Crear un nuevo pedido
   * @param {Object} order - Datos del pedido
   * @returns {Object} Pedido creado
   */
  create(order) {
    const newOrder = {
      id: storage.generateId(),
      ...order,
      status: order.status || 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${newOrder.id}`, newOrder);
    return newOrder;
  },

  /**
   * Actualizar estado de un pedido
   * @param {string} id - ID del pedido
   * @param {string} status - Nuevo estado
   * @returns {Object|null} Pedido actualizado o null
   */
  updateStatus(id, status) {
    const order = this.getById(id);
    if (!order) return null;

    const wasDelivered = order.status === 'delivered';
    const updated = {
      ...order,
      status,
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${id}`, updated);

    // Si el pedido se marca como entregado, crear venta automáticamente
    if (status === 'delivered' && !wasDelivered) {
      this.markAsDelivered(id);
    }

    return updated;
  },

  /**
   * Marcar un pedido como entregado y crear venta automáticamente
   * @param {string} id - ID del pedido
   * @returns {Object} Venta creada
   */
  markAsDelivered(id) {
    const order = this.getById(id);
    if (!order) return null;

    // Calcular ganancia total
    const totalProfit = order.items.reduce((profit, item) => {
      const itemProfit = (item.price - (item.costPrice || 0)) * item.quantity;
      return profit + itemProfit;
    }, 0);

    // Crear venta
    const sale = salesService.create({
      orderId: order.id,
      customerId: order.customerId,
      customerName: order.customerName,
      items: order.items,
      subtotal: order.subtotal,
      shipping: order.shipping || 0,
      tax: order.tax || 0,
      total: order.total,
      profit: totalProfit,
      paymentMethod: order.paymentMethod,
      notes: `Venta generada automáticamente del pedido #${order.id}`,
    });

    return sale;
  },
};

