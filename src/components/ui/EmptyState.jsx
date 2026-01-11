import Button from './Button';

/**
 * Componente EmptyState para mostrar estados vacíos
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.icon - Icono a mostrar
 * @param {string} props.title - Título del estado vacío
 * @param {string} props.description - Descripción del estado vacío
 * @param {Object} props.action - Objeto con { label, onClick } para el botón de acción
 * @param {string} props.className - Clases CSS adicionales
 */
const EmptyState = ({
  icon,
  title = 'No hay elementos',
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}
    >
      {icon && (
        <div className="mb-4 text-text-light opacity-50">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-text mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-text-light max-w-md mb-6">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick} variant="primary">
          {action.label}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;

