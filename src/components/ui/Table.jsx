import { useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import EmptyState from './EmptyState';
import Spinner from './Spinner';

/**
 * Componente Table reutilizable
 * 
 * @param {Object} props
 * @param {Array} props.columns - Array de objetos con { key, label, sortable, render }
 * @param {Array} props.data - Array de datos a mostrar
 * @param {Function} props.onRowClick - Función a ejecutar al hacer click en una fila
 * @param {boolean} props.loading - Muestra un spinner de carga
 * @param {string} props.emptyMessage - Mensaje cuando no hay datos
 * @param {string} props.className - Clases CSS adicionales
 */
const Table = ({
  columns = [],
  data = [],
  onRowClick,
  loading = false,
  emptyMessage = 'No hay datos disponibles',
  className = '',
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    const column = columns.find((col) => col.key === key);
    if (!column || !column.sortable) return;

    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue === bValue) return 0;

    const comparison = aValue > bValue ? 1 : -1;
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ChevronsUpDown size={16} className="text-text-light" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={16} className="text-primary" />
    ) : (
      <ChevronDown size={16} className="text-primary" />
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (data.length === 0) {
    return <EmptyState title={emptyMessage} />;
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      {/* Vista de tabla en desktop */}
      <table className="hidden md:table w-full border-collapse">
        <thead>
          <tr className="bg-background border-b border-border">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-left text-sm font-semibold text-text ${
                  column.sortable ? 'cursor-pointer hover:bg-surface/50' : ''
                }`}
                onClick={() => column.sortable && handleSort(column.key)}
              >
                <div className="flex items-center gap-2">
                  {column.label}
                  {column.sortable && getSortIcon(column.key)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, index) => (
            <tr
              key={row.id || index}
              className={`border-b border-border transition-colors ${
                onRowClick ? 'cursor-pointer hover:bg-background' : ''
              }`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-sm text-text">
                  {column.render
                    ? column.render(row[column.key], row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Vista de cards en móvil */}
      <div className="md:hidden space-y-4">
        {sortedData.map((row, index) => (
          <div
            key={row.id || index}
            className={`bg-surface border border-border rounded-lg p-4 space-y-2 ${
              onRowClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
            }`}
            onClick={() => onRowClick && onRowClick(row)}
          >
            {columns.map((column) => (
              <div key={column.key} className="flex justify-between items-start">
                <span className="text-sm font-medium text-text-light">
                  {column.label}:
                </span>
                <span className="text-sm text-text text-right flex-1 ml-4">
                  {column.render
                    ? column.render(row[column.key], row)
                    : row[column.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Table;

