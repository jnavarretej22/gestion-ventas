import { storage } from './storage';
import { productsService } from './products.service';

const STORAGE_PREFIX = 'categories_';

/**
 * Servicio para gestionar categorías
 */
export const categoriesService = {
  /**
   * Obtener todas las categorías
   * @returns {Array} Lista de categorías
   */
  getAll() {
    const categories = storage.getAll(STORAGE_PREFIX);
    return categories.map((item) => item.value).sort((a, b) => {
      return (a.name || '').localeCompare(b.name || '');
    });
  },

  /**
   * Obtener una categoría por ID
   * @param {string} id - ID de la categoría
   * @returns {Object|null} Categoría o null
   */
  getById(id) {
    return storage.get(`${STORAGE_PREFIX}${id}`);
  },

  /**
   * Crear una nueva categoría
   * @param {Object} category - Datos de la categoría
   * @returns {Object} Categoría creada
   */
  create(category) {
    const newCategory = {
      id: storage.generateId(),
      ...category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${newCategory.id}`, newCategory);
    return newCategory;
  },

  /**
   * Actualizar una categoría
   * @param {string} id - ID de la categoría
   * @param {Object} categoryData - Datos a actualizar
   * @returns {Object|null} Categoría actualizada o null
   */
  update(id, categoryData) {
    const existing = this.getById(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...categoryData,
      updatedAt: new Date().toISOString(),
    };

    storage.set(`${STORAGE_PREFIX}${id}`, updated);
    return updated;
  },

  /**
   * Eliminar una categoría
   * @param {string} id - ID de la categoría
   * @returns {boolean} true si se eliminó correctamente
   */
  delete(id) {
    // Verificar si hay productos asociados
    const products = productsService.getByCategory(id);
    if (products.length > 0) {
      throw new Error(
        `No se puede eliminar la categoría porque tiene ${products.length} producto(s) asociado(s)`
      );
    }

    storage.remove(`${STORAGE_PREFIX}${id}`);
    return true;
  },

  /**
   * Obtener categorías con conteo de productos
   * @returns {Array} Lista de categorías con productCount
   */
  getWithProductCount() {
    const categories = this.getAll();
    const products = productsService.getAll();

    return categories.map((category) => ({
      ...category,
      productCount: products.filter((p) => p.categoryId === category.id).length,
    }));
  },
};

