import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { categoriesService } from '../../services/categories.service';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Card from '../ui/Card';

/**
 * Componente ProductFilters - Filtros y búsqueda de productos
 * 
 * @param {Object} props
 * @param {Function} props.onFilterChange - Función que recibe los filtros aplicados
 */
const ProductFilters = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    onlyOffers: false,
    sortBy: 'recent',
    search: '',
  });
  const [categories] = useState(categoriesService.getAll());

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  const clearFilters = () => {
    const clearedFilters = {
      category: '',
      minPrice: '',
      maxPrice: '',
      onlyOffers: false,
      sortBy: 'recent',
      search: '',
    };
    setFilters(clearedFilters);
    if (onFilterChange) {
      onFilterChange(clearedFilters);
    }
  };

  const hasActiveFilters = 
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.onlyOffers ||
    filters.sortBy !== 'recent' ||
    filters.search;

  return (
    <Card className="sticky top-20">
      <h3 className="font-semibold text-text mb-4">Filtros</h3>

      <div className="space-y-4">
        {/* Búsqueda */}
        <div>
          <Input
            type="text"
            placeholder="Buscar productos..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            icon={<Search size={18} />}
          />
        </div>

        {/* Categoría */}
        <div>
          <Input
            type="select"
            label="Categoría"
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            options={[
              { value: '', label: 'Todas las categorías' },
              ...categories.map((cat) => ({
                value: cat.id,
                label: cat.name,
              })),
            ]}
          />
        </div>

        {/* Rango de precio */}
        <div>
          <label className="block text-sm font-medium text-text mb-2">
            Rango de precio
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              placeholder="Mínimo"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              min="0"
              step="0.01"
            />
            <Input
              type="number"
              placeholder="Máximo"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Solo ofertas */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.onlyOffers}
              onChange={(e) => handleFilterChange('onlyOffers', e.target.checked)}
              className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
            />
            <span className="text-sm text-text">Solo ofertas</span>
          </label>
        </div>

        {/* Ordenar por */}
        <div>
          <Input
            type="select"
            label="Ordenar por"
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            options={[
              { value: 'recent', label: 'Más recientes' },
              { value: 'name-asc', label: 'Nombre (A-Z)' },
              { value: 'name-desc', label: 'Nombre (Z-A)' },
              { value: 'price-asc', label: 'Precio: menor a mayor' },
              { value: 'price-desc', label: 'Precio: mayor a menor' },
            ]}
          />
        </div>

        {/* Botón limpiar filtros */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="w-full"
          >
            <X size={16} className="mr-2" />
            Limpiar filtros
          </Button>
        )}
      </div>
    </Card>
  );
};

export default ProductFilters;

