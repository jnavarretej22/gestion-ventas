import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, FolderTree, AlertTriangle } from 'lucide-react';
import { categoriesService } from '../../services/categories.service';
import { productsService } from '../../services/products.service';
import { useToast } from '../../components/ui/ToastContainer';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ImageUploader from '../../components/ui/ImageUploader';
import Alert from '../../components/ui/Alert';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';

/**
 * Página CategoriesManager - Gestión de categorías (ADMIN)
 */
const CategoriesManager = () => {
  const { success, error } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    icon: '',
    active: true,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    setLoading(true);
    const allCategories = categoriesService.getWithProductCount();
    setCategories(allCategories);
    setLoading(false);
  };

  const handleCreateCategory = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      image: '',
      icon: '',
      active: true,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
      icon: category.icon || '',
      active: category.active !== undefined ? category.active : true,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteCategory = (category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (!categoryToDelete) return;

    try {
      categoriesService.delete(categoryToDelete.id);
      loadCategories();
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
      success('Categoría eliminada correctamente');
    } catch (err) {
      error(err.message || 'Error al eliminar la categoría');
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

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

  const handleImageChange = (images) => {
    handleChange('image', images[0] || '');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const categoryData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image,
        icon: formData.icon.trim(),
        active: formData.active,
      };

      if (editingCategory) {
        categoriesService.update(editingCategory.id, categoryData);
        success('Categoría actualizada correctamente');
      } else {
        categoriesService.create(categoryData);
        success('Categoría creada correctamente');
      }

      setIsModalOpen(false);
      setEditingCategory(null);
      loadCategories();
    } catch (err) {
      error('Error al guardar la categoría: ' + (err.message || 'Error desconocido'));
    }
  };

  const getProductCount = (categoryId) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.productCount || 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        {/* Información y acciones */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-light">
              {categories.length} categoría{categories.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="primary" onClick={handleCreateCategory}>
            <Plus size={20} className="mr-2" />
            Nueva Categoría
          </Button>
        </div>

        {/* Grid de Categorías */}
        {categories.length === 0 ? (
          <EmptyState
            icon={<FolderTree size={64} className="text-text-light opacity-30" />}
            title="No hay categorías"
            description="Crea tu primera categoría para organizar tus productos"
            action={{
              label: 'Crear categoría',
              onClick: handleCreateCategory,
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => {
              const productCount = getProductCount(category.id);
              const hasProducts = productCount > 0;

              return (
                <Card key={category.id} hoverable className="relative">
                  {/* Imagen o Icono */}
                  <div className="aspect-video bg-background rounded-t-lg overflow-hidden mb-4">
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl">
                          {category.icon || '📦'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Información */}
                  <div className="px-4 pb-4">
                    <h3 className="font-semibold text-lg text-text mb-2">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-sm text-text-light line-clamp-2 mb-3">
                        {category.description}
                      </p>
                    )}

                    {/* Contador de productos */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-text-light">
                        {productCount} producto{productCount !== 1 ? 's' : ''}
                      </span>
                      {!category.active && (
                        <span className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded">
                          Inactiva
                        </span>
                      )}
                    </div>

                    {/* Botones */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditCategory(category)}
                        className="flex-1"
                      >
                        <Edit size={16} className="mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteCategory(category)}
                        disabled={hasProducts}
                        className="flex-1 text-danger border-danger hover:bg-danger/10"
                        title={
                          hasProducts
                            ? 'No se puede eliminar: tiene productos asociados'
                            : 'Eliminar categoría'
                        }
                      >
                        <Trash2 size={16} className="mr-1" />
                        Eliminar
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Modal de Categoría */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCategory(null);
          }}
          title={editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nombre */}
            <Input
              type="text"
              label="Nombre *"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
              required
            />

            {/* Descripción */}
            <Input
              type="textarea"
              label="Descripción"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
            />

            {/* Icono (emoji) */}
            <Input
              type="text"
              label="Icono (emoji)"
              value={formData.icon}
              onChange={(e) => handleChange('icon', e.target.value)}
              helperText="Ejemplo: 📦, 👕, 🏠"
              placeholder="📦"
            />

            {/* Imagen */}
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Imagen
              </label>
              <ImageUploader
                images={formData.image ? [formData.image] : []}
                onChange={handleImageChange}
                maxImages={1}
              />
            </div>

            {/* Estado */}
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => handleChange('active', e.target.checked)}
                  className="w-5 h-5 text-primary border-border rounded focus:ring-primary"
                />
                <span className="text-sm font-medium text-text">
                  Categoría activa
                </span>
              </label>
              <p className="text-xs text-text-light mt-1 ml-8">
                Las categorías inactivas no se mostrarán en la tienda pública
              </p>
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <Button type="submit" variant="primary" className="flex-1">
                {editingCategory ? 'Actualizar' : 'Crear'} Categoría
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingCategory(null);
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Modal>

        {/* Modal de Confirmación de Eliminación */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setCategoryToDelete(null);
          }}
          title="Confirmar Eliminación"
          size="md"
        >
          {categoryToDelete && (
            <div className="space-y-4">
              {getProductCount(categoryToDelete.id) > 0 ? (
                <Alert variant="error">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={24} />
                    <div>
                      <p className="font-semibold mb-1">
                        No se puede eliminar esta categoría
                      </p>
                      <p className="text-sm">
                        La categoría <strong>"{categoryToDelete.name}"</strong>{' '}
                        tiene {getProductCount(categoryToDelete.id)} producto(s)
                        asociado(s). Por favor, elimina o mueve los productos
                        antes de eliminar la categoría.
                      </p>
                    </div>
                  </div>
                </Alert>
              ) : (
                <Alert variant="warning">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={24} />
                    <div>
                      <p className="font-semibold mb-1">
                        ¿Estás seguro de eliminar esta categoría?
                      </p>
                      <p className="text-sm">
                        Esta acción no se puede deshacer. La categoría{' '}
                        <strong>"{categoryToDelete.name}"</strong> será eliminada
                        permanentemente.
                      </p>
                    </div>
                  </div>
                </Alert>
              )}

              <div className="flex gap-3">
                {getProductCount(categoryToDelete.id) === 0 && (
                  <Button
                    variant="danger"
                    onClick={confirmDelete}
                    className="flex-1"
                  >
                    Eliminar
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setCategoryToDelete(null);
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </Modal>
    </div>
  );
};

export default CategoriesManager;

