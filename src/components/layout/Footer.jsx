import { Link } from 'react-router-dom';
import { useStore } from '../../hooks/useStore';
import { Facebook, Instagram, Youtube } from 'lucide-react';

/**
 * Componente Footer con información de la tienda, contacto y redes sociales
 */
const Footer = () => {
  const { store, labels, contact, social, business, paymentMethods } = useStore();
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { key: 'facebook', url: social.facebook, icon: Facebook },
    { key: 'instagram', url: social.instagram, icon: Instagram },
    { key: 'youtube', url: social.youtube, icon: Youtube },
  ].filter((item) => item.url);

  const footerLinks = [
    { path: '/', label: labels.home },
    { path: '/productos', label: labels.products },
    { path: '/categorias', label: labels.categories },
    { path: '/nosotros', label: labels.about },
    { path: '/contacto', label: labels.contact },
  ];

  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Información de la tienda */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-10 w-auto"
                />
              ) : (
                <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                  {store.name.charAt(0)}
                </div>
              )}
              <h3 className="font-bold text-lg text-text">{store.name}</h3>
            </div>
            {store.description && (
              <p className="text-sm text-text-light mb-4">{store.description}</p>
            )}
            {store.slogan && (
              <p className="text-sm font-medium text-primary">{store.slogan}</p>
            )}
          </div>

          {/* Enlaces de navegación */}
          <div>
            <h4 className="font-semibold text-text mb-4">Navegación</h4>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-text-light hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Información de contacto */}
          <div>
            <h4 className="font-semibold text-text mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm text-text-light">
              {contact.address && (
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">📍</span>
                  <span>{contact.address}</span>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a
                    href={`tel:${contact.phone}`}
                    className="hover:text-primary transition-colors"
                  >
                    📞 {contact.phone}
                  </a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="hover:text-primary transition-colors"
                  >
                    ✉️ {contact.email}
                  </a>
                </li>
              )}
              {contact.schedule && (
                <li>
                  <span>🕒 {contact.schedule}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Redes sociales y métodos de pago */}
          <div>
            {socialLinks.length > 0 && (
              <>
                <h4 className="font-semibold text-text mb-4">Síguenos</h4>
                <div className="flex gap-3 mb-6">
                  {socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.key}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-background rounded-lg text-text-light hover:text-primary hover:bg-primary/10 transition-colors"
                        aria-label={social.key}
                      >
                        <Icon size={20} />
                      </a>
                    );
                  })}
                </div>
              </>
            )}

            {paymentMethods && paymentMethods.some((pm) => pm.enabled) && (
              <>
                <h4 className="font-semibold text-text mb-4">Métodos de pago</h4>
                <div className="flex flex-wrap gap-2">
                  {paymentMethods
                    .filter((pm) => pm.enabled)
                    .map((pm) => (
                      <span
                        key={pm.id}
                        className="text-2xl"
                        title={pm.name}
                        aria-label={pm.name}
                      >
                        {pm.icon}
                      </span>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-text-light">
          <p>
            © {currentYear} {store.name}. Todos los derechos reservados.
          </p>
          {business.currency && (
            <p className="mt-1">
              Precios en {business.currencySymbol} {business.currency}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

