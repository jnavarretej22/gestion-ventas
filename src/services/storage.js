/**
 * Abstracción de localStorage con prefijo único
 */
const PREFIX = 'ecommerce_';

export const storage = {
  /**
   * Obtener un valor del localStorage
   * @param {string} key - Clave del valor
   * @returns {any} Valor almacenado o null
   */
  get(key) {
    try {
      const item = localStorage.getItem(PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error al obtener ${key}:`, error);
      return null;
    }
  },

  /**
   * Guardar un valor en localStorage
   * @param {string} key - Clave del valor
   * @param {any} value - Valor a guardar
   */
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error al guardar ${key}:`, error);
    }
  },

  /**
   * Eliminar un valor del localStorage
   * @param {string} key - Clave del valor a eliminar
   */
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch (error) {
      console.error(`Error al eliminar ${key}:`, error);
    }
  },

  /**
   * Limpiar todo el localStorage con el prefijo
   */
  clear() {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error al limpiar storage:', error);
    }
  },

  /**
   * Obtener todos los valores con un prefijo específico
   * @param {string} prefix - Prefijo adicional (ej: 'products_', 'orders_')
   * @returns {Array} Array de objetos { key, value }
   */
  getAll(prefix = '') {
    try {
      const keys = Object.keys(localStorage);
      const fullPrefix = PREFIX + prefix;
      return keys
        .filter((key) => key.startsWith(fullPrefix))
        .map((key) => ({
          key: key.replace(fullPrefix, ''),
          value: JSON.parse(localStorage.getItem(key)),
        }));
    } catch (error) {
      console.error(`Error al obtener todos los ${prefix}:`, error);
      return [];
    }
  },

  /**
   * Generar un ID único
   * @returns {string} ID único basado en timestamp y random
   */
  generateId() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
};

