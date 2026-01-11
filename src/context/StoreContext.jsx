import { createContext, useContext, useEffect, useState } from 'react';
import { storeConfig } from '../config/store.config';
import { storage } from '../services/storage';
import '../styles/theme.css';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  // Cargar configuración desde localStorage o usar la por defecto
  const loadConfig = () => {
    const savedConfig = storage.get('storeConfig');
    if (savedConfig) {
      // Fusionar con la configuración por defecto para asegurar que todos los campos existan
      return { ...storeConfig, ...savedConfig };
    }
    return storeConfig;
  };

  const [config, setConfig] = useState(loadConfig);

  // Aplicar variables CSS dinámicamente
  useEffect(() => {
    const root = document.documentElement;
    const { theme } = config;

    // Aplicar colores
    root.style.setProperty('--color-primary', theme.colors.primary);
    root.style.setProperty('--color-primary-hover', theme.colors.primaryHover);
    root.style.setProperty('--color-secondary', theme.colors.secondary);
    root.style.setProperty('--color-accent', theme.colors.accent);
    root.style.setProperty('--color-danger', theme.colors.danger);
    root.style.setProperty('--color-warning', theme.colors.warning);
    root.style.setProperty('--color-success', theme.colors.success);
    root.style.setProperty('--color-background', theme.colors.background);
    root.style.setProperty('--color-surface', theme.colors.surface);
    root.style.setProperty('--color-text', theme.colors.text);
    root.style.setProperty('--color-text-light', theme.colors.textLight);
    root.style.setProperty('--color-border', theme.colors.border);

    // Aplicar tipografía
    root.style.setProperty('--font-family', theme.fontFamily);
    root.style.setProperty('--border-radius', theme.borderRadius);

    // Actualizar título y favicon
    document.title = config.store.name;
    const favicon = document.querySelector("link[rel='icon']");
    if (favicon && config.store.favicon) {
      favicon.href = config.store.favicon;
    }
  }, [config]);

  const updateConfig = (newConfig) => {
    const updatedConfig = { ...config, ...newConfig };
    setConfig(updatedConfig);
    // Guardar en localStorage
    storage.set('storeConfig', updatedConfig);
  };

  const resetConfig = () => {
    setConfig(storeConfig);
    storage.remove('storeConfig');
  };

  const value = {
    config,
    updateConfig,
    resetConfig,
    // Helpers para acceso rápido
    store: config.store,
    theme: config.theme,
    contact: config.contact,
    social: config.social,
    business: config.business,
    labels: config.labels,
    paymentMethods: config.paymentMethods,
    orderStatuses: config.orderStatuses,
    features: config.features,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore debe usarse dentro de StoreProvider');
  }
  return context;
};

