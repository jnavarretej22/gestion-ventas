/**
 * Componente Badge reutilizable
 * 
 * @param {Object} props
 * @param {string} props.variant - Variante: 'primary', 'secondary', 'success', 'danger', 'warning', 'accent'
 * @param {string} props.size - Tamaño: 'sm', 'md', 'lg'
 * @param {boolean} props.dot - Muestra solo un punto
 * @param {React.ReactNode} props.children - Contenido del badge
 * @param {string} props.className - Clases CSS adicionales
 */
const Badge = ({
  variant = 'primary',
  size = 'md',
  dot = false,
  children,
  className = '',
  ...props
}) => {
  const variantClasses = {
    primary: 'bg-primary/10 text-primary border-primary/20',
    secondary: 'bg-secondary/10 text-secondary border-secondary/20',
    success: 'bg-success/10 text-success border-success/20',
    danger: 'bg-danger/10 text-danger border-danger/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    accent: 'bg-accent/10 text-accent border-accent/20',
  };

  const sizeClasses = {
    sm: dot ? 'w-2 h-2' : 'px-1.5 py-0.5 text-xs',
    md: dot ? 'w-2.5 h-2.5' : 'px-2 py-1 text-sm',
    lg: dot ? 'w-3 h-3' : 'px-2.5 py-1.5 text-base',
  };

  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-full border';
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if (dot) {
    return <span className={classes} {...props} aria-label={children} />;
  }

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

export default Badge;

