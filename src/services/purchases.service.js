import { storage } from './storage';
import { productsService } from './products.service';

const STORAGE_PREFIX = 'purchases_';

/**
 * Servicio para gestionar compras
 */
export const purchasesService = {
  /**
   * Obtener todas las compras
   * @returns {Array} Lista de compras
   */
  getAll() {
    const purchases = storage.getAll(STORAGE_PREFIX);
    return purchases
      .map((item) => item.value)
      .sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  },

  /**
   * Obtener una compra por ID
   * @param {string} id - ID de la compra
   * @returns {Object|null} Compra o null
   */
  getById(id) {
    return storage.get(`${STORAGE_PREFIX}${id}`);
  },

  /**
   * Crear una nueva compra y actualizar stock
   * @param {Object} purchase - Datos de la compra
   * @returns {Object} Compra creada
   */
  create(purchase) {
    const newPurchase = {
      id: storage.generateId(),
      ...purchase,
      createdAt: new Date().toISOString(),
    };

    // Actualizar stock de productos
    if (purchase.items && Array.isArray(purchase.items)) {
      purchase.items.forEach((item) => {
        if (item.productId) {
          productsService.updateStock(item.productId, item.quantity);
        }
      });
    }

    storage.set(`${STORAGE_PREFIX}${newPurchase.id}`, newPurchase);
    return newPurchase;
  },

  /**
   * Obtener compras por rango de fechas
   * @param {Date} startDate - Fecha de inicio
   * @param {Date} endDate - Fecha de fin
   * @returns {Array} Lista de compras
   */
  getByDateRange(startDate, endDate) {
    return this.getAll().filter((purchase) => {
      const purchaseDate = new Date(purchase.createdAt);
      return purchaseDate >= startDate && purchaseDate <= endDate;
    });
  },

  /**
   * Eliminar una compra
   * @param {string} id - ID de la compra
   * @returns {boolean} true si se eliminó correctamente
   */
  delete(id) {
    storage.remove(`${STORAGE_PREFIX}${id}`);
    return true;
  },
};

