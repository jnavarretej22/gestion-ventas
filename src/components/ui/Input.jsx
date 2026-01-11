import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Componente Input reutilizable
 * 
 * @param {Object} props
 * @param {string} props.type - Tipo: 'text', 'email', 'password', 'number', 'textarea', 'select'
 * @param {string} props.label - Etiqueta del input
 * @param {string} props.error - Mensaje de error
 * @param {string} props.helperText - Texto de ayuda
 * @param {React.ReactNode} props.icon - Icono a mostrar
 * @param {boolean} props.required - Indica si es requerido
 * @param {string} props.className - Clases CSS adicionales
 * @param {Array} props.options - Opciones para select
 */
const Input = forwardRef(({
  type = 'text',
  label,
  error,
  helperText,
  icon,
  required = false,
  className = '',
  options = [],
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const baseClasses = 'w-full px-4 py-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1';
  const normalClasses = 'border-border text-text bg-surface focus:border-primary focus:ring-primary';
  const errorClasses = 'border-danger text-text bg-surface focus:border-danger focus:ring-danger';
  const disabledClasses = 'bg-background cursor-not-allowed opacity-50';

  const inputClasses = error
    ? `${baseClasses} ${errorClasses}`
    : `${baseClasses} ${normalClasses}`;

  const finalClasses = props.disabled
    ? `${inputClasses} ${disabledClasses}`
    : inputClasses;

  const renderInput = () => {
    if (type === 'textarea') {
      return (
        <textarea
          ref={ref}
          className={`${finalClasses} min-h-[100px] resize-y ${className}`}
          {...props}
        />
      );
    }

    if (type === 'select') {
      return (
        <select
          ref={ref}
          className={`${finalClasses} ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    const inputType = type === 'password' && showPassword ? 'text' : type;

    return (
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-light">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          type={inputType}
          className={`${finalClasses} ${icon ? 'pl-10' : ''} ${type === 'password' ? 'pr-10' : ''} ${className}`}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {type === 'password' && (
          <button
            type="button"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-light hover:text-text transition-colors"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text mb-1.5">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      {renderInput()}
      {error && (
        <p className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1.5 text-sm text-text-light">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;

