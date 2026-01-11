import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { useToast } from '../../components/ui/ToastContainer';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

/**
 * Página ContactPage - Información de contacto
 */
const ContactPage = () => {
  const { store, labels, contact, social } = useStore();
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'El mensaje es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Simular envío de formulario
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // En producción, aquí se enviaría el formulario a un servidor
      console.log('Formulario de contacto:', formData);

      success('Mensaje enviado correctamente. Te contactaremos pronto.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      error('Error al enviar el mensaje. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    if (!contact.whatsapp) return;

    const message = encodeURIComponent(
      `Hola, me gustaría contactar con ${store.name}`
    );
    window.open(
      `https://wa.me/${contact.whatsapp}?text=${message}`,
      '_blank'
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-light mb-6">
        <Link to="/" className="hover:text-primary transition-colors">
          {labels.home}
        </Link>
        <ChevronRight size={16} />
        <span className="text-text">{labels.contact}</span>
      </nav>

      {/* Título */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-text mb-4">
          {labels.contact || 'Contacto'}
        </h1>
        <p className="text-xl text-text-light">
          Estamos aquí para ayudarte. Contáctanos y te responderemos pronto.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Información de contacto */}
        <div className="space-y-6">
          <Card>
            <h2 className="text-2xl font-bold text-text mb-6">
              Información de Contacto
            </h2>
            <div className="space-y-4">
              {contact.address && (
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <MapPin size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text mb-1">Dirección</h3>
                    <p className="text-text-light">{contact.address}</p>
                    {contact.city && (
                      <p className="text-text-light">
                        {contact.city}, {contact.country}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {contact.phone && (
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Phone size={24} className="text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text mb-1">Teléfono</h3>
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-primary hover:underline"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>
              )}

              {contact.email && (
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-warning/10 rounded-lg">
                    <Mail size={24} className="text-warning" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text mb-1">Email</h3>
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-primary hover:underline"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              {contact.schedule && (
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-success/10 rounded-lg">
                    <Clock size={24} className="text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text mb-1">Horario</h3>
                    <p className="text-text-light">{contact.schedule}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* WhatsApp */}
          {contact.whatsapp && (
            <Card>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-success/10 rounded-full mb-4">
                  <MessageCircle size={32} className="text-success" />
                </div>
                <h3 className="text-xl font-bold text-text mb-2">
                  Escríbenos por WhatsApp
                </h3>
                <p className="text-text-light mb-4">
                  Responde tus dudas de forma rápida y directa
                </p>
                <Button
                  variant="success"
                  size="lg"
                  onClick={handleWhatsApp}
                  className="w-full"
                >
                  <MessageCircle size={20} className="mr-2" />
                  Abrir WhatsApp
                </Button>
              </div>
            </Card>
          )}

          {/* Redes sociales */}
          {(social.facebook || social.instagram || social.youtube || social.tiktok) && (
            <Card>
              <h3 className="text-xl font-bold text-text mb-4">
                Síguenos en Redes Sociales
              </h3>
              <div className="flex flex-wrap gap-3">
                {social.facebook && (
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                  >
                    <Facebook size={20} />
                    <span>Facebook</span>
                  </a>
                )}
                {social.instagram && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-pink-500/10 text-pink-500 rounded-lg hover:bg-pink-500/20 transition-colors"
                  >
                    <Instagram size={20} />
                    <span>Instagram</span>
                  </a>
                )}
                {social.youtube && (
                  <a
                    href={social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                  >
                    <Youtube size={20} />
                    <span>YouTube</span>
                  </a>
                )}
                {social.tiktok && (
                  <a
                    href={social.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-black/10 text-black rounded-lg hover:bg-black/20 transition-colors"
                  >
                    <span className="text-lg">🎵</span>
                    <span>TikTok</span>
                  </a>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Formulario de contacto */}
        <Card>
          <h2 className="text-2xl font-bold text-text mb-6">
            Envíanos un Mensaje
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              label="Nombre completo *"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
              required
            />

            <Input
              type="email"
              label="Email *"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={errors.email}
              required
            />

            <Input
              type="tel"
              label="Teléfono"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              error={errors.phone}
            />

            <Input
              type="text"
              label="Asunto"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              error={errors.subject}
              placeholder="Ej: Consulta sobre productos"
            />

            <Input
              type="textarea"
              label="Mensaje *"
              value={formData.message}
              onChange={(e) => handleChange('message', e.target.value)}
              error={errors.message}
              rows={6}
              required
              placeholder="Escribe tu mensaje aquí..."
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              size="lg"
              loading={isSubmitting}
            >
              Enviar Mensaje
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ContactPage;

