import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

/**
 * Componente Toast - Notificaciones temporales
 * 
 * @param {Object} props
 * @param {string} props.variant - Variante: 'success', 'error', 'warning', 'info'
 * @param {string} props.message - Mensaje a mostrar
 * @param {number} props.duration - Duración en ms (default: 3000)
 * @param {Function} props.onClose - Función a ejecutar al cerrar
 */
const Toast = ({ variant = 'info', message, duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        if (onClose) {
          setTimeout(onClose, 300); // Esperar animación
        }
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const variants = {
    success: {
      bg: 'bg-success/10',
      border: 'border-success/20',
      text: 'text-success',
      icon: CheckCircle,
    },
    error: {
      bg: 'bg-danger/10',
      border: 'border-danger/20',
      text: 'text-danger',
      icon: AlertCircle,
    },
    warning: {
      bg: 'bg-warning/10',
      border: 'border-warning/20',
      text: 'text-warning',
      icon: AlertTriangle,
    },
    info: {
      bg: 'bg-primary/10',
      border: 'border-primary/20',
      text: 'text-primary',
      icon: Info,
    },
  };

  const variantConfig = variants[variant];
  const Icon = variantConfig.icon;

  if (!isVisible) return null;

  return (
    <div
      className={`${variantConfig.bg} ${variantConfig.border} border rounded-lg p-4 shadow-lg min-w-[300px] max-w-md animate-slideDown flex items-start gap-3`}
    >
      <Icon className={`${variantConfig.text} flex-shrink-0 mt-0.5`} size={20} />
      <p className={`flex-1 text-sm font-medium ${variantConfig.text}`}>
        {message}
      </p>
      {onClose && (
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className={`${variantConfig.text} hover:opacity-70 transition-opacity flex-shrink-0`}
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default Toast;

