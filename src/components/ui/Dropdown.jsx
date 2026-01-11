import { useState, useRef, useEffect } from 'react';

/**
 * Componente Dropdown reutilizable
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.trigger - Elemento que activa el dropdown
 * @param {Array} props.items - Array de objetos con { id, label, icon, onClick, divider }
 * @param {string} props.align - Alineación: 'left', 'right'
 * @param {boolean} props.closeOnSelect - Cerrar al seleccionar un item
 * @param {string} props.className - Clases CSS adicionales
 */
const Dropdown = ({
  trigger,
  items = [],
  align = 'right',
  closeOnSelect = true,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          setIsOpen(false);
        }
      });
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleItemClick = (item) => {
    if (item.onClick) {
      item.onClick(item);
    }
    if (closeOnSelect) {
      setIsOpen(false);
    }
  };

  const alignClasses = {
    left: 'left-0',
    right: 'right-0',
  };

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>

      {isOpen && (
        <div
          className={`absolute top-full mt-2 w-56 bg-surface border border-border rounded-lg shadow-lg z-50 ${alignClasses[align]}`}
          role="menu"
        >
          <div className="py-1">
            {items.map((item, index) => {
              if (item.divider) {
                return (
                  <div
                    key={`divider-${index}`}
                    className="border-t border-border my-1"
                  />
                );
              }

              return (
                <button
                  key={item.id || index}
                  role="menuitem"
                  className={`w-full text-left px-4 py-2 text-sm text-text hover:bg-background transition-colors flex items-center gap-2 ${
                    item.danger ? 'text-danger hover:bg-danger/10' : ''
                  }`}
                  onClick={() => handleItemClick(item)}
                >
                  {item.icon && <span>{item.icon}</span>}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dropdown;

