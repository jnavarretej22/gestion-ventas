import Spinner from './Spinner';

/**
 * Componente LoadingOverlay - Overlay de carga para operaciones async
 * 
 * @param {Object} props
 * @param {boolean} props.isLoading - Controla si se muestra el overlay
 * @param {string} props.message - Mensaje opcional a mostrar
 */
const LoadingOverlay = ({ isLoading, message = 'Cargando...' }) => {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface rounded-lg p-8 shadow-xl flex flex-col items-center gap-4 max-w-sm mx-4">
        <Spinner size="lg" />
        {message && (
          <p className="text-text font-medium text-center">{message}</p>
        )}
      </div>
    </div>
  );
};

export default LoadingOverlay;

