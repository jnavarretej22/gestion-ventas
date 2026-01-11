import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../hooks/useStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';

/**
 * Página Login - Iniciar sesión
 */
const Login = () => {
  const { labels } = useStore();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = login(formData.email, formData.password);
      
      if (result.success) {
        // Redirigir según el rol o a la ruta intentada
        const from = location.state?.from?.pathname || '/';
        if (result.user.role === 'admin') {
          navigate(from.startsWith('/admin') ? from : '/admin', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError(result.error || 'Credenciales inválidas');
      }
    } catch (err) {
      setError('Error al iniciar sesión. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <Card>
            <h1 className="text-3xl font-bold text-text mb-2 text-center">
              {labels.login || 'Iniciar sesión'}
            </h1>
            <p className="text-text-light text-center mb-6">
              Ingresa tus credenciales para continuar
            </p>

            {error && (
              <Alert variant="error" dismissible onDismiss={() => setError('')} className="mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label="Email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
                autoComplete="email"
              />

              <Input
                type="password"
                label="Contraseña"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                required
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                size="lg"
                loading={isSubmitting}
              >
                {labels.login || 'Iniciar sesión'}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-text-light">
              <p>
                ¿No tienes cuenta?{' '}
                <Link to="/registro" className="text-primary hover:underline">
                  Regístrate aquí
                </Link>
              </p>
            </div>

            <div className="mt-4 p-4 bg-background rounded-lg text-xs text-text-light">
              <p className="font-semibold mb-1">Credenciales de prueba:</p>
              <p>Email: admin@admin.com</p>
              <p>Contraseña: admin123</p>
            </div>
          </Card>
        </div>
      </div>
  );
};

export default Login;

