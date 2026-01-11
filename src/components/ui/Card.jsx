/**
 * Componente Card reutilizable
 * 
 * @param {Object} props
 * @param {string} props.title - Título de la tarjeta
 * @param {string} props.subtitle - Subtítulo de la tarjeta
 * @param {React.ReactNode} props.children - Contenido principal
 * @param {React.ReactNode} props.footer - Contenido del footer
 * @param {boolean} props.hoverable - Aplica efecto hover
 * @param {Function} props.onClick - Función a ejecutar al hacer click
 * @param {string} props.className - Clases CSS adicionales
 */
const Card = ({
  title,
  subtitle,
  children,
  footer,
  hoverable = false,
  onClick,
  className = '',
  ...props
}) => {
  const baseClasses = 'bg-surface rounded-lg border border-border shadow-sm overflow-hidden';
  const hoverClasses = hoverable || onClick ? 'transition-all duration-200 hover:shadow-md cursor-pointer' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';

  const classes = `${baseClasses} ${hoverClasses} ${clickableClasses} ${className}`;

  return (
    <div
      className={classes}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e);
        }
      } : undefined}
      {...props}
    >
      {(title || subtitle) && (
        <div className="px-6 py-4 border-b border-border">
          {title && <h3 className="text-lg font-semibold text-text">{title}</h3>}
          {subtitle && <p className="mt-1 text-sm text-text-light">{subtitle}</p>}
        </div>
      )}
      <div className="px-6 py-4">{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-border bg-background">{footer}</div>
      )}
    </div>
  );
};

export default Card;

