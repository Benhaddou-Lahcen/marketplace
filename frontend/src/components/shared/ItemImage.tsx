import { useState } from 'react';

interface ItemImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const ItemImage = ({ src, alt, className = '' }: ItemImageProps) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const getImageUrl = (imagePath: string): string => {
    if (!imagePath || error) {
      return 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop';
    }

    // Si c'est déjà une URL complète
    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    // Construire l'URL MinIO
    const minioUrl = import.meta.env.VITE_MINIO_URL || 'http://localhost:9000';
    const bucketName = import.meta.env.VITE_MINIO_BUCKET || 'rental-uploads';
    
    return `${minioUrl}/${bucketName}/${imagePath}`;
  };

  return (
    <img
      src={getImageUrl(src)}
      alt={alt}
      className={`${className} ${loading ? 'bg-gray-200 animate-pulse' : ''}`}
      onLoad={() => setLoading(false)}
      onError={() => {
        setError(true);
        setLoading(false);
      }}
    />
  );
};
