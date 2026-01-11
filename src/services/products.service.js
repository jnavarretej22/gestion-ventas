import { storage } from './storage';

const STORAGE_PREFIX = 'products_';

/**
 * Servicio para gestionar productos
 */
export const productsService = {
  /**
   * Obtener todos los productos
   * @returns {Array} Lista de productos
   */
  getAll() {
    const products = storage.getAll(STORAGE_PREFIX);
    return products.map((item) => item.value).sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  },

  /**
   * Obtener un producto por ID
   * @param {string} id - ID del producto
   * @returns {Object|null} Producto o null
   */
  getById(id) {
    return storage.get(`${STORAGE_PREFIX}${id}`);
  },

  /**
   * Obtener productos por categoría
   * @param {string} categoryId - ID de la categoría
   * @returns {Array} Lista de productos
   */
  getByCategory(categoryId) {
    return this.getAll().filter((product) => product.categoryId === categoryId);
  },

  /**
   * Obtener productos en oferta
   * @returns {Array} Lista de productos en oferta
   */
  getOffers() {
    return this.getAll().filter((product) => product.onOffer === true);
  },

  /**
   * Buscar productos
   * @param {string} query - Término de búsqueda
   * @returns {Array} Lista de productos que coinciden
   */
  search(query) {
    const lowerQuery = query.toLowerCase();
    return this.getAll().filter(
      (product) =>
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description?.toLowerCase().includes(lowerQuery) ||
        product.sku?.toLowerCase().includes(lowerQuery)
    );
  },

  /**
   * Crear un nuevo producto
   * @param {Object} product - Datos del producto
   * @returns {Object} Producto creado
   */
  create(product) {
    const newProduct = {
      id: storage.generateId(),
      ...product,
      stock: product.stock || 0,
      onOffer: product.onOffer || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${newProduct.id}`, newProduct);
    return newProduct;
  },

  /**
   * Actualizar un producto
   * @param {string} id - ID del producto
   * @param {Object} productData - Datos a actualizar
   * @returns {Object|null} Producto actualizado o null
   */
  update(id, productData) {
    const existing = this.getById(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...productData,
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${id}`, updated);
    return updated;
  },

  /**
   * Eliminar un producto
   * @param {string} id - ID del producto
   * @returns {boolean} true si se eliminó correctamente
   */
  delete(id) {
    storage.remove(`${STORAGE_PREFIX}${id}`);
    return true;
  },

  /**
   * Activar/desactivar oferta de un producto
   * @param {string} id - ID del producto
   * @returns {Object|null} Producto actualizado o null
   */
  toggleOffer(id) {
    const product = this.getById(id);
    if (!product) return null;

    return this.update(id, { onOffer: !product.onOffer });
  },

  /**
   * Actualizar stock de un producto
   * @param {string} id - ID del producto
   * @param {number} quantity - Cantidad a agregar (puede ser negativa)
   * @returns {Object|null} Producto actualizado o null
   */
  updateStock(id, quantity) {
    const product = this.getById(id);
    if (!product) return null;

    const newStock = Math.max(0, (product.stock || 0) + quantity);
    return this.update(id, { stock: newStock });
  },
};

