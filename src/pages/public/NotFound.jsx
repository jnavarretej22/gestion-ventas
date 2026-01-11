import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';

/**
 * Página 404 - Página no encontrada
 */
const NotFound = () => {
  return (
    <div className="container mx-auto px-4 py-16">
        <EmptyState
          icon={
            <div className="text-8xl font-bold text-text-light opacity-20">
              404
            </div>
          }
          title="Página no encontrada"
          description="Lo sentimos, la página que buscas no existe o ha sido movida."
          action={{
            label: 'Volver al inicio',
            onClick: () => (window.location.href = '/'),
          }}
        />
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link to="/">
            <Button variant="primary" size="lg">
              <Home size={20} className="mr-2" />
              Ir al inicio
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.history.back()}
          >
            <ArrowLeft size={20} className="mr-2" />
            Volver atrás
          </Button>
        </div>
      </div>
  );
};

export default NotFound;

