import { storage } from './storage';

const STORAGE_PREFIX = 'sales_';

/**
 * Servicio para gestionar ventas
 */
export const salesService = {
  /**
   * Obtener todas las ventas
   * @returns {Array} Lista de ventas
   */
  getAll() {
    const sales = storage.getAll(STORAGE_PREFIX);
    return sales
      .map((item) => item.value)
      .sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  },

  /**
   * Obtener una venta por ID
   * @param {string} id - ID de la venta
   * @returns {Object|null} Venta o null
   */
  getById(id) {
    return storage.get(`${STORAGE_PREFIX}${id}`);
  },

  /**
   * Obtener ventas por rango de fechas
   * @param {Date} startDate - Fecha de inicio
   * @param {Date} endDate - Fecha de fin
   * @returns {Array} Lista de ventas
   */
  getByDateRange(startDate, endDate) {
    return this.getAll().filter((sale) => {
      const saleDate = new Date(sale.createdAt);
      return saleDate >= startDate && saleDate <= endDate;
    });
  },

  /**
   * Crear una nueva venta
   * @param {Object} sale - Datos de la venta
   * @returns {Object} Venta creada
   */
  create(sale) {
    const newSale = {
      id: storage.generateId(),
      ...sale,
      profit: sale.profit || 0,
      createdAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${newSale.id}`, newSale);
    return newSale;
  },

  /**
   * Obtener estadísticas de ventas
   * @returns {Object} Estadísticas
   */
  getStats() {
    const sales = this.getAll();

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
    const totalProfit = sales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
    const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0;
    const averageProfit = totalSales > 0 ? totalProfit / totalSales : 0;

    return {
      totalSales,
      totalRevenue,
      totalProfit,
      averageSale,
      averageProfit,
    };
  },

  /**
   * Obtener ventas diarias de los últimos N días
   * @param {number} days - Número de días
   * @returns {Array} Array de objetos { date, revenue, profit, count }
   */
  getDailySales(days = 7) {
    const sales = this.getAll();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const daySales = sales.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        saleDate.setHours(0, 0, 0, 0);
        return saleDate.getTime() === date.getTime();
      });

      result.push({
        date: date.toISOString().split('T')[0],
        revenue: daySales.reduce((sum, s) => sum + (s.total || 0), 0),
        profit: daySales.reduce((sum, s) => sum + (s.profit || 0), 0),
        count: daySales.length,
      });
    }

    return result;
  },
};

