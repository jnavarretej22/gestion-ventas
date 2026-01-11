import { Link } from 'react-router-dom';
import { ChevronRight, Store, Heart, Award, Users } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import Card from '../../components/ui/Card';

/**
 * Página AboutPage - Sobre nosotros
 */
const AboutPage = () => {
  const { store, labels } = useStore();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
        <Link to="/" className="hover:text-primary transition-colors">
          {labels.home}
        </Link>
        <ChevronRight size={16} />
        <span className="text-text">{labels.about}</span>
      </nav>

      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-text mb-4">
          {labels.about || 'Sobre Nosotros'}
        </h1>
        {store.slogan && (
          <p className="text-xl text-text-light">{store.slogan}</p>
        )}
      </div>

      {/* Descripción principal */}
      {store.description && (
        <Card className="mb-8">
          <div className="prose max-w-none">
            <p className="text-lg text-text leading-relaxed">
              {store.description}
            </p>
          </div>
        </Card>
      )}

      {/* Secciones destacadas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
            <Store size={32} className="text-primary" />
          </div>
          <h3 className="text-xl font-bold text-text mb-2">Nuestra Tienda</h3>
          <p className="text-text-light">
            {store.description || 'Comprometidos con la calidad y el servicio al cliente.'}
          </p>
        </Card>

        <Card className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
            <Heart size={32} className="text-accent" />
          </div>
          <h3 className="text-xl font-bold text-text mb-2">Nuestra Misión</h3>
          <p className="text-text-light">
            Ofrecer productos de calidad con el mejor servicio y atención personalizada.
          </p>
        </Card>

        <Card className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-warning/10 rounded-full mb-4">
            <Award size={32} className="text-warning" />
          </div>
          <h3 className="text-xl font-bold text-text mb-2">Nuestros Valores</h3>
          <p className="text-text-light">
            Calidad, honestidad, compromiso y satisfacción del cliente.
          </p>
        </Card>
      </div>

      {/* Información de contacto */}
      <Card>
        <h2 className="text-2xl font-bold text-text mb-6 flex items-center gap-3">
          <Users size={28} className="text-primary" />
          Contáctanos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-text mb-2">Información de Contacto</h3>
            <p className="text-text-light mb-1">
              <strong>Dirección:</strong> {store.contact?.address || 'No especificada'}
            </p>
            <p className="text-text-light mb-1">
              <strong>Ciudad:</strong> {store.contact?.city || 'No especificada'}
            </p>
            <p className="text-text-light mb-1">
              <strong>Teléfono:</strong> {store.contact?.phone || 'No especificado'}
            </p>
            <p className="text-text-light mb-1">
              <strong>Email:</strong> {store.contact?.email || 'No especificado'}
            </p>
            {store.contact?.schedule && (
              <p className="text-text-light">
                <strong>Horario:</strong> {store.contact.schedule}
              </p>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-text mb-2">Visítanos</h3>
            <p className="text-text-light">
              Estamos aquí para ayudarte. Si tienes alguna pregunta, no dudes en contactarnos.
            </p>
            <Link to="/contacto" className="inline-block mt-4">
              <button className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors">
                Ir a Contacto
              </button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AboutPage;

