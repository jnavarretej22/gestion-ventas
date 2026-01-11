import { useState } from 'react';
import { Plus, X, Trash2, Edit2 } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import Alert from '../ui/Alert';

/**
 * Componente VariantsManager - Gestiona variantes de productos (tallas, colores, medidas, etc.)
 * 
 * @param {Object} props
 * @param {Array} props.variants - Array de variantes existentes
 * @param {Function} props.onChange - Función que se ejecuta cuando cambian las variantes
 */
const VariantsManager = ({ variants = [], onChange }) => {
  const [showAddVariant, setShowAddVariant] = useState(false);
  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantOptions, setNewVariantOptions] = useState('');
  const [editingVariantIndex, setEditingVariantIndex] = useState(null);
  const [editVariantName, setEditVariantName] = useState('');
  const [editVariantOptions, setEditVariantOptions] = useState('');

  // Inicializar variantes si no existen
  const currentVariants = variants || [];

  const handleAddVariant = () => {
    if (!newVariantName.trim()) return;

    const options = newVariantOptions
      .split(',')
      .map(opt => opt.trim())
      .filter(opt => opt.length > 0);

    if (options.length === 0) {
      alert('Debes agregar al menos una opción para la variante');
      return;
    }

    const newVariant = {
      name: newVariantName.trim(),
      options: options,
    };

    const updatedVariants = [...currentVariants, newVariant];
    onChange(updatedVariants);

    // Limpiar formulario
    setNewVariantName('');
    setNewVariantOptions('');
    setShowAddVariant(false);
  };

  const handleEditVariant = (index) => {
    const variant = currentVariants[index];
    setEditingVariantIndex(index);
    setEditVariantName(variant.name);
    setEditVariantOptions(variant.options.join(', '));
  };

  const handleSaveEdit = () => {
    if (!editVariantName.trim()) return;

    const options = editVariantOptions
      .split(',')
      .map(opt => opt.trim())
      .filter(opt => opt.length > 0);

    if (options.length === 0) {
      alert('Debes agregar al menos una opción para la variante');
      return;
    }

    const updatedVariants = [...currentVariants];
    updatedVariants[editingVariantIndex] = {
      name: editVariantName.trim(),
      options: options,
    };

    onChange(updatedVariants);
    setEditingVariantIndex(null);
    setEditVariantName('');
    setEditVariantOptions('');
  };

  const handleCancelEdit = () => {
    setEditingVariantIndex(null);
    setEditVariantName('');
    setEditVariantOptions('');
  };

  const handleRemoveVariant = (index) => {
    if (window.confirm('¿Estás seguro de eliminar esta variante?')) {
      const updatedVariants = currentVariants.filter((_, i) => i !== index);
      onChange(updatedVariants);
    }
  };

  const handleAddOption = (variantIndex, option) => {
    if (!option.trim()) return;

    const updatedVariants = [...currentVariants];
    if (!updatedVariants[variantIndex].options.includes(option.trim())) {
      updatedVariants[variantIndex].options.push(option.trim());
      onChange(updatedVariants);
    }
  };

  const handleRemoveOption = (variantIndex, optionIndex) => {
    const updatedVariants = [...currentVariants];
    updatedVariants[variantIndex].options = updatedVariants[variantIndex].options.filter(
      (_, i) => i !== optionIndex
    );
    onChange(updatedVariants);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-text">
          Variantes del Producto (Tallas, Colores, Medidas, etc.)
        </label>
        {!showAddVariant && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddVariant(true)}
          >
            <Plus size={16} className="mr-1" />
            Agregar Variante
          </Button>
        )}
      </div>

      {showAddVariant && (
        <Card className="p-4 border-2 border-primary/20">
          <div className="space-y-3">
            <Input
              type="text"
              label="Nombre de la variante *"
              placeholder="Ej: Talla, Color, Medida, Material"
              value={newVariantName}
              onChange={(e) => setNewVariantName(e.target.value)}
              helperText="Ejemplos: Talla, Color, Medida, Material, Tamaño"
            />
            <Input
              type="textarea"
              label="Opciones (separadas por comas) *"
              placeholder="Ej: M, L, XL, XXL o Rojo, Azul, Verde o 2 pulgadas, 3 pulgadas, 4 pulgadas"
              value={newVariantOptions}
              onChange={(e) => setNewVariantOptions(e.target.value)}
              rows={3}
              helperText="Separa cada opción con una coma. Ej: M, L, XL, XXL"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={handleAddVariant}
                disabled={!newVariantName.trim() || !newVariantOptions.trim()}
                className="flex-1"
              >
                Agregar Variante
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddVariant(false);
                  setNewVariantName('');
                  setNewVariantOptions('');
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </Card>
      )}

      {currentVariants.length > 0 && (
        <div className="space-y-3">
          {currentVariants.map((variant, variantIndex) => (
            <Card key={variantIndex} className="p-4">
              {editingVariantIndex === variantIndex ? (
                // Modo edición
                <div className="space-y-3">
                  <Input
                    type="text"
                    label="Nombre de la variante *"
                    value={editVariantName}
                    onChange={(e) => setEditVariantName(e.target.value)}
                  />
                  <Input
                    type="textarea"
                    label="Opciones (separadas por comas) *"
                    value={editVariantOptions}
                    onChange={(e) => setEditVariantOptions(e.target.value)}
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleSaveEdit}
                      className="flex-1"
                    >
                      Guardar
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCancelEdit}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                // Modo visualización
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-text">{variant.name}</h4>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditVariant(variantIndex)}
                        className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Editar variante"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(variantIndex)}
                        className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                        title="Eliminar variante"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((option, optionIndex) => (
                      <div
                        key={optionIndex}
                        className="flex items-center gap-1 px-3 py-1 bg-background border border-border rounded-lg"
                      >
                        <span className="text-sm text-text">{option}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(variantIndex, optionIndex)}
                          className="text-danger hover:text-danger/80 ml-1"
                          title="Eliminar opción"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Agregar nueva opción"
                      className="flex-1"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddOption(variantIndex, e.target.value);
                          e.target.value = '';
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        const input = e.target.closest('.flex').querySelector('input');
                        if (input && input.value.trim()) {
                          handleAddOption(variantIndex, input.value);
                          input.value = '';
                        }
                      }}
                    >
                      <Plus size={16} />
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {currentVariants.length === 0 && !showAddVariant && (
        <Alert variant="info">
          <p className="text-sm">
            No hay variantes configuradas. Puedes agregar variantes como tallas (M, L, XL),
            colores (Rojo, Azul, Verde), medidas (2 pulgadas, 3 pulgadas), etc.
          </p>
        </Alert>
      )}
    </div>
  );
};

export default VariantsManager;

