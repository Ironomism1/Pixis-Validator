import React, { useCallback, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  className?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, className = '' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const validateAndUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('File must be an image (JPG, PNG)');
      return;
    }
    if (file.size > 6 * 1024 * 1024) { // 6MB limit
      setError('File size exceeds 6MB limit');
      return;
    }
    setError(null);
    onImageSelected(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  return (
    <div className={`relative group cursor-pointer ${className}`}>
      <div 
        onDragEnter={handleDrag} 
        onDragLeave={handleDrag} 
        onDragOver={handleDrag} 
        onDrop={handleDrop}
        onClick={() => document.getElementById('fileInput')?.click()}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300
          flex flex-col items-center justify-center h-64
          ${isDragging 
            ? 'border-primary bg-primary/10' 
            : 'border-slate-300 dark:border-slate-600 hover:border-primary dark:hover:border-primary bg-white dark:bg-surface'}
        `}
      >
        <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4 group-hover:scale-110 transition-transform">
          <Upload className="w-8 h-8 text-slate-400 group-hover:text-primary" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
          Upload an Image
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Drag & drop or click to browse
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Supports JPG, PNG up to 6MB
        </p>
        
        <input 
          id="fileInput"
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleChange}
        />
      </div>
      
      {error && (
        <div className="absolute -bottom-10 left-0 right-0 flex items-center justify-center text-red-500 text-sm animate-fade-in">
          <AlertCircle className="w-4 h-4 mr-1" />
          {error}
        </div>
      )}
    </div>
  );
};