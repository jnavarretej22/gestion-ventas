import { productsService } from './products.service';
import { categoriesService } from './categories.service';
import { ordersService } from './orders.service';
import { salesService } from './sales.service';

/**
 * Servicio para obtener estadísticas del dashboard
 */
export const statsService = {
  /**
   * Obtener todas las estadísticas del dashboard
   * @returns {Object} Estadísticas completas
   */
  getDashboardStats() {
    const products = productsService.getAll();
    const categories = categoriesService.getAll();
    const orders = ordersService.getAll();
    const sales = salesService.getAll();

    // Productos con stock bajo (menos de 10 unidades)
    const lowStockProducts = products.filter((p) => (p.stock || 0) < 10);

    // Pedidos pendientes
    const pendingOrders = orders.filter((o) => o.status === 'pending');

    // Productos más vendidos (basado en ventas)
    const productSales = {};
    sales.forEach((sale) => {
      if (sale.items) {
        sale.items.forEach((item) => {
          if (!productSales[item.productId]) {
            productSales[item.productId] = {
              productId: item.productId,
              productName: item.name,
              totalSold: 0,
              totalRevenue: 0,
            };
          }
          productSales[item.productId].totalSold += item.quantity;
          productSales[item.productId].totalRevenue += item.price * item.quantity;
        });
      }
    });

    const topSellingProducts = Object.values(productSales)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5)
      .map((item) => {
        const product = productsService.getById(item.productId);
        return {
          ...item,
          image: product?.image,
          category: product?.categoryId,
        };
      });

    // Pedidos recientes (últimos 5)
    const recentOrders = orders.slice(0, 5);

    // Ventas por día (últimos 7 días)
    const salesByDay = salesService.getDailySales(7);

    // Ventas por categoría
    const salesByCategory = {};
    sales.forEach((sale) => {
      if (sale.items) {
        sale.items.forEach((item) => {
          const product = productsService.getById(item.productId);
          if (product && product.categoryId) {
            const category = categoriesService.getById(product.categoryId);
            const categoryName = category?.name || 'Sin categoría';
            if (!salesByCategory[categoryName]) {
              salesByCategory[categoryName] = {
                name: categoryName,
                revenue: 0,
                count: 0,
              };
            }
            salesByCategory[categoryName].revenue += item.price * item.quantity;
            salesByCategory[categoryName].count += item.quantity;
          }
        });
      }
    });

    const salesByCategoryArray = Object.values(salesByCategory).sort(
      (a, b) => b.revenue - a.revenue
    );

    // Calcular totales
    const salesStats = salesService.getStats();

    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      totalOrders: orders.length,
      pendingOrders: pendingOrders.length,
      totalSales: salesStats.totalSales,
      totalRevenue: salesStats.totalRevenue,
      totalProfit: salesStats.totalProfit,
      lowStockProducts: lowStockProducts.slice(0, 5), // Top 5
      topSellingProducts,
      recentOrders,
      salesByDay,
      salesByCategory: salesByCategoryArray,
    };
  },
};

