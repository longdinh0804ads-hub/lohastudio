
import React, { useCallback, useMemo } from 'react';
import type { ImageFile, Mode } from '../types';
import { UserIcon, ProductIcon } from './IconComponents';

interface ImageUploaderProps {
  mode: Mode;
  images: ImageFile[];
  setImages: React.Dispatch<React.SetStateAction<ImageFile[]>>;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const UploadSlot: React.FC<{ onFileUpload: (file: File) => void; label: string; icon: React.ReactNode; className?: string }> = ({ onFileUpload, label, icon, className = 'h-32' }) => {
  const onDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      onFileUpload(event.dataTransfer.files[0]);
    }
  }, [onFileUpload]);

  const onDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        onFileUpload(e.target.files[0]);
        e.target.value = ''; // Reset input to allow re-uploading the same file
    }
  }

  return (
    <div className="w-full">
      <label onDrop={onDrop} onDragOver={onDragOver} className={`flex flex-col items-center justify-center w-full ${className} border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700 transition-colors`}>
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          {icon}
          <p className="mb-2 text-sm text-gray-400 px-1"><span className="font-semibold">{label}</span> or drag & drop</p>
        </div>
        <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
      </label>
    </div>
  );
};

const ImagePreview: React.FC<{ image: ImageFile; onRemove: (id: string) => void; className?: string }> = ({ image, onRemove, className = 'h-32' }) => (
    <div className={`relative group w-full ${className}`}>
        <img src={image.base64} alt={image.file.name} className="w-full h-full object-cover rounded-lg" />
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onRemove(image.id)} className="text-white bg-red-600 hover:bg-red-700 rounded-full p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                </svg>
            </button>
        </div>
    </div>
);


export const ImageUploader: React.FC<ImageUploaderProps> = ({ mode, images, setImages }) => {

  const handleFileUpload = async (file: File, type: 'model' | 'product') => {
    const base64 = await fileToBase64(file);
    const newImage: ImageFile = { id: `${file.name}-${Date.now()}`, base64, file, type };
    
    setImages(prev => {
        if (type === 'model') {
            // Replace existing model image
            return [newImage, ...prev.filter(img => img.type !== 'model')];
        }
        // Add new product image, ensuring we don't exceed the total limit
        const otherImages = prev.filter(img => img.id !== newImage.id);
        const newImages = [...otherImages, newImage];
        return newImages.slice(-4); // Keep only the last 4 images
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };
  
  const modelImage = useMemo(() => images.find(img => img.type === 'model'), [images]);
  const productImages = useMemo(() => images.filter(img => img.type === 'product'), [images]);
  const maxProducts = mode === 'virtualTryOn' ? 3 : 4;


  return (
    <div className="space-y-4">
        {mode === 'virtualTryOn' && (
             <div className="flex justify-center">
              <div className="w-48"> {/* Container to control width */}
                {modelImage ? 
                  <ImagePreview image={modelImage} onRemove={removeImage} className="h-64" /> : 
                  <UploadSlot onFileUpload={file => handleFileUpload(file, 'model')} label="Upload Model" icon={<UserIcon className="w-8 h-8 mb-3 text-gray-400" />} className="h-64" />
                }
              </div>
            </div>
        )}
        <p className="text-sm text-center text-gray-400">{mode === 'productIsolation' ? 'Upload up to 4 product images.' : 'Upload up to 3 product images.'}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {productImages.map(img => <ImagePreview key={img.id} image={img} onRemove={removeImage} className="h-32" />)}
            {productImages.length < maxProducts && (
                <UploadSlot onFileUpload={file => handleFileUpload(file, 'product')} label="Upload Product" icon={<ProductIcon className="w-8 h-8 mb-3 text-gray-400" />} className="h-32" />
            )}
        </div>
    </div>
  );
};
    