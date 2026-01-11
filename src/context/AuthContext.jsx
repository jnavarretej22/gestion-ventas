import { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../services/storage';

const AuthContext = createContext(null);

// Usuario admin por defecto
const DEFAULT_ADMIN = {
  id: 'admin_1',
  email: 'admin@admin.com',
  password: 'admin123',
  name: 'Administrador',
  role: 'admin',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar usuario desde localStorage al iniciar
  useEffect(() => {
    const savedUser = storage.get('user');
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const login = (email, password) => {
    // Verificar usuario admin por defecto
    if (email === DEFAULT_ADMIN.email && password === DEFAULT_ADMIN.password) {
      const adminUser = {
        ...DEFAULT_ADMIN,
        password: undefined, // No guardar password
      };
      setUser(adminUser);
      storage.set('user', adminUser);
      return { success: true, user: adminUser };
    }

    // Buscar usuario en storage
    const users = storage.getAll('users_') || [];
    const foundUser = users.find(
      (u) => u.value.email === email && u.value.password === password
    );

    if (foundUser) {
      const userData = {
        ...foundUser.value,
        password: undefined, // No guardar password
      };
      setUser(userData);
      storage.set('user', userData);
      return { success: true, user: userData };
    }

    return { success: false, error: 'Credenciales inválidas' };
  };

  const register = (userData) => {
    // Verificar si el email ya existe
    const users = storage.getAll('users_') || [];
    const exists = users.some((u) => u.value.email === userData.email);

    if (exists) {
      return { success: false, error: 'El email ya está registrado' };
    }

    // Crear nuevo usuario
    const newUser = {
      id: storage.generateId(),
      ...userData,
      role: userData.role || 'customer',
      createdAt: new Date().toISOString(),
    };

    storage.set(`users_${newUser.id}`, newUser);

    // Auto-login después del registro
    const userWithoutPassword = {
      ...newUser,
      password: undefined,
    };
    setUser(userWithoutPassword);
    storage.set('user', userWithoutPassword);

    return { success: true, user: userWithoutPassword };
  };

  const logout = () => {
    setUser(null);
    storage.remove('user');
  };

  const isAuthenticated = () => {
    return user !== null;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    register,
    isAuthenticated: isAuthenticated(),
    isAdmin: isAdmin(),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

