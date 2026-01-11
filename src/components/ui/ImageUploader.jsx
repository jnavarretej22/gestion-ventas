import { useState, useRef } from 'react';
import { X, Upload, GripVertical } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import Button from './Button';

/**
 * Componente ImageUploader para subir múltiples imágenes
 * 
 * @param {Object} props
 * @param {Array} props.images - Array de imágenes actuales (base64 o URLs)
 * @param {Function} props.onChange - Función que recibe el array de imágenes actualizado
 * @param {number} props.maxImages - Máximo de imágenes permitidas
 * @param {string} props.className - Clases CSS adicionales
 */
const ImageUploader = ({
  images = [],
  onChange,
  maxImages,
  className = '',
}) => {
  const { features } = useStore();
  const fileInputRef = useRef(null);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const max = maxImages || features.maxImagesPerProduct || 4;

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    const remainingSlots = max - images.length;
    const filesToProcess = files.slice(0, remainingSlots);

    try {
      const base64Images = await Promise.all(
        filesToProcess.map((file) => convertToBase64(file))
      );
      onChange([...images, ...base64Images]);
    } catch (error) {
      console.error('Error al procesar imágenes:', error);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(dropIndex, 0, draggedImage);

    onChange(newImages);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const canAddMore = images.length < max;

  return (
    <div className={className}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        {images.map((image, index) => (
          <div
            key={index}
            className={`relative group border-2 border-dashed border-border rounded-lg overflow-hidden bg-background ${
              dragOverIndex === index ? 'border-primary' : ''
            } ${draggedIndex === index ? 'opacity-50' : ''}`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
          >
            <img
              src={image}
              alt={`Imagen ${index + 1}`}
              className="w-full h-32 object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="p-2 bg-danger text-white rounded-lg hover:bg-danger/90 transition-colors"
                aria-label="Eliminar imagen"
              >
                <X size={16} />
              </button>
              <div className="p-2 bg-surface text-text rounded-lg cursor-move">
                <GripVertical size={16} />
              </div>
            </div>
            {index === 0 && (
              <div className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-1 rounded">
                Principal
              </div>
            )}
          </div>
        ))}

        {canAddMore && (
          <label
            className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary hover:bg-background transition-colors"
          >
            <Upload size={24} className="text-text-light mb-2" />
            <span className="text-sm text-text-light">Agregar</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        )}
      </div>

      {!canAddMore && (
        <p className="text-sm text-text-light">
          Máximo {max} imágenes permitidas
        </p>
      )}
    </div>
  );
};

export default ImageUploader;

