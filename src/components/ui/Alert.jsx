import { useState } from 'react';
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';

/**
 * Componente Alert reutilizable
 * 
 * @param {Object} props
 * @param {string} props.variant - Variante: 'info', 'success', 'warning', 'error'
 * @param {string} props.title - Título del alert
 * @param {string} props.description - Descripción del alert
 * @param {boolean} props.dismissible - Permite cerrar el alert
 * @param {Function} props.onDismiss - Función a ejecutar al cerrar
 * @param {React.ReactNode} props.children - Contenido personalizado
 * @param {string} props.className - Clases CSS adicionales
 */
const Alert = ({
  variant = 'info',
  title,
  description,
  dismissible = false,
  onDismiss,
  children,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const variants = {
    info: {
      bg: 'bg-primary/10',
      border: 'border-primary/20',
      text: 'text-primary',
      icon: Info,
    },
    success: {
      bg: 'bg-success/10',
      border: 'border-success/20',
      text: 'text-success',
      icon: CheckCircle,
    },
    warning: {
      bg: 'bg-warning/10',
      border: 'border-warning/20',
      text: 'text-warning',
      icon: AlertTriangle,
    },
    error: {
      bg: 'bg-danger/10',
      border: 'border-danger/20',
      text: 'text-danger',
      icon: AlertCircle,
    },
  };

  const variantConfig = variants[variant];
  const Icon = variantConfig.icon;

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) {
      onDismiss();
    }
  };

  return (
    <div
      className={`${variantConfig.bg} ${variantConfig.border} border rounded-lg p-4 ${className}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <Icon className={`${variantConfig.text} flex-shrink-0 mt-0.5`} size={20} />
        <div className="flex-1">
          {title && (
            <h4 className={`font-semibold ${variantConfig.text} mb-1`}>
              {title}
            </h4>
          )}
          {description && (
            <p className={`text-sm ${variantConfig.text} opacity-90`}>
              {description}
            </p>
          )}
          {children}
        </div>
        {dismissible && (
          <button
            onClick={handleDismiss}
            className={`${variantConfig.text} hover:opacity-70 transition-opacity flex-shrink-0`}
            aria-label="Cerrar alerta"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );
};

export default Alert;

