import { useState, useEffect } from 'react';
import { useStore } from '../../hooks/useStore';
import { categoriesService } from '../../services/categories.service';
import Button from '../ui/Button';
import Input from '../ui/Input';
import ImageUploader from '../ui/ImageUploader';
import Alert from '../ui/Alert';
import VariantsManager from './VariantsManager';

/**
 * Componente ProductForm - Formulario para crear/editar productos (ADMIN)
 * 
 * @param {Object} props
 * @param {Object} props.initialData - Datos iniciales del producto (modo editar)
 * @param {Function} props.onSubmit - Función a ejecutar al enviar
 * @param {Function} props.onCancel - Función a ejecutar al cancelar
 */
const ProductForm = ({ initialData, onSubmit, onCancel }) => {
  const { labels, business } = useStore();
  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    description: '',
    costPrice: '',
    price: '',
    stock: '',
    onOffer: false,
    offerPrice: '',
    features: {},
    variants: [],
    images: [],
    sku: '',
  });
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [featureKey, setFeatureKey] = useState('');
  const [featureValue, setFeatureValue] = useState('');

  const isEditMode = !!initialData;

  useEffect(() => {
    setCategories(categoriesService.getAll());
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        categoryId: initialData.categoryId || '',
        name: initialData.name || '',
        description: initialData.description || '',
        costPrice: initialData.costPrice || '',
        price: initialData.price || '',
        stock: initialData.stock || '',
        onOffer: initialData.onOffer || false,
        offerPrice: initialData.offerPrice || initialData.price || '',
        features: initialData.features || {},
        variants: initialData.variants || [],
        images: initialData.images || (initialData.image ? [initialData.image] : []),
        sku: initialData.sku || '',
      });
    }
  }, [initialData]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Limpiar error del campo
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleAddFeature = () => {
    if (featureKey.trim() && featureValue.trim()) {
      setFormData((prev) => ({
        ...prev,
        features: {
          ...prev.features,
          [featureKey.trim()]: featureValue.trim(),
        },
      }));
      setFeatureKey('');
      setFeatureValue('');
    }
  };

  const handleRemoveFeature = (key) => {
    setFormData((prev) => {
      const newFeatures = { ...prev.features };
      delete newFeatures[key];
      return { ...prev, features: newFeatures };
    });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.categoryId) newErrors.categoryId = 'La categoría es requerida';
    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido';
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'El precio de venta debe ser mayor a 0';
    }
    if (formData.costPrice && parseFloat(formData.costPrice) >= parseFloat(formData.price)) {
      newErrors.costPrice = 'El precio de compra debe ser menor al precio de venta';
    }
    if (formData.onOffer && formData.offerPrice) {
      if (parseFloat(formData.offerPrice) >= parseFloat(formData.price)) {
        newErrors.offerPrice = 'El precio de oferta debe ser menor al precio normal';
      }
    }
    if (formData.stock !== '' && parseFloat(formData.stock) < 0) {
      newErrors.stock = 'El stock no puede ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const productData = {
      categoryId: formData.categoryId,
      name: formData.name.trim(),
      description: formData.description.trim(),
      costPrice: parseFloat(formData.costPrice) || 0,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock) || 0,
      onOffer: formData.onOffer,
      offerPrice: formData.onOffer ? parseFloat(formData.offerPrice) : undefined,
      features: formData.features,
      variants: formData.variants || [],
      images: formData.images,
      image: formData.images[0] || '',
      sku: formData.sku.trim() || undefined,
    };

    if (onSubmit) {
      onSubmit(productData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Categoría */}
      <Input
        type="select"
        label="Categoría *"
        value={formData.categoryId}
        onChange={(e) => handleChange('categoryId', e.target.value)}
        error={errors.categoryId}
        required
        options={[
          { value: '', label: 'Seleccionar categoría' },
          ...categories.map((cat) => ({
            value: cat.id,
            label: cat.name,
          })),
        ]}
      />

      {/* Nombre */}
      <Input
        type="text"
        label="Nombre del producto *"
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
        error={errors.name}
        required
      />

      {/* SKU */}
      <Input
        type="text"
        label="SKU (Código de producto)"
        value={formData.sku}
        onChange={(e) => handleChange('sku', e.target.value)}
      />

      {/* Descripción */}
      <Input
        type="textarea"
        label="Descripción"
        value={formData.description}
        onChange={(e) => handleChange('description', e.target.value)}
        rows={4}
      />

      {/* Precios */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          type="number"
          label="Precio de compra"
          value={formData.costPrice}
          onChange={(e) => handleChange('costPrice', e.target.value)}
          error={errors.costPrice}
          min="0"
          step="0.01"
        />
        <Input
          type="number"
          label="Precio de venta *"
          value={formData.price}
          onChange={(e) => handleChange('price', e.target.value)}
          error={errors.price}
          required
          min="0"
          step="0.01"
        />
      </div>

      {/* Stock */}
      <Input
        type="number"
        label="Stock inicial"
        value={formData.stock}
        onChange={(e) => handleChange('stock', e.target.value)}
        error={errors.stock}
        min="0"
      />

      {/* Es oferta */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.onOffer}
            onChange={(e) => handleChange('onOffer', e.target.checked)}
            className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
          />
          <span className="font-medium text-text">Es oferta</span>
        </label>
      </div>

      {/* Precio de oferta (visible solo si es oferta) */}
      {formData.onOffer && (
        <Input
          type="number"
          label="Precio de oferta *"
          value={formData.offerPrice}
          onChange={(e) => handleChange('offerPrice', e.target.value)}
          error={errors.offerPrice}
          min="0"
          step="0.01"
          helperText="Debe ser menor al precio de venta"
        />
      )}

      {/* Variantes */}
      <div>
        <VariantsManager
          variants={formData.variants}
          onChange={(variants) => handleChange('variants', variants)}
        />
      </div>

      {/* Características */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Características
        </label>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Nombre de la característica"
              value={featureKey}
              onChange={(e) => setFeatureKey(e.target.value)}
              className="flex-1"
            />
            <Input
              type="text"
              placeholder="Valor"
              value={featureValue}
              onChange={(e) => setFeatureValue(e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleAddFeature}
              disabled={!featureKey.trim() || !featureValue.trim()}
            >
              Agregar
            </Button>
          </div>

          {Object.keys(formData.features).length > 0 && (
            <div className="space-y-2">
              {Object.entries(formData.features).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 bg-background rounded-lg border border-border"
                >
                  <span className="text-sm text-text">
                    <strong>{key}:</strong> {value}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(key)}
                    className="text-danger hover:text-danger/80 text-sm"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Imágenes */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Imágenes (máximo 4)
        </label>
        <ImageUploader
          images={formData.images}
          onChange={(images) => handleChange('images', images)}
          maxImages={4}
        />
      </div>

      {/* Botones */}
      <div className="flex gap-4 pt-4 border-t border-border">
        <Button type="submit" variant="primary" className="flex-1">
          {isEditMode ? 'Actualizar producto' : 'Crear producto'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
};

export default ProductForm;

