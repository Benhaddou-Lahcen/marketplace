import sharp from 'sharp';
import { minioClient, bucketName } from '../config/minio';
import { v4 as uuidv4 } from 'uuid';
import { BadRequestError } from '../utils/errors';

export const uploadImage = async (
  file: Express.Multer.File,
  folder: string = 'items'
): Promise<string> => {
  try {
    // Optimiser l'image avec sharp
    const optimizedBuffer = await sharp(file.buffer)
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();

    const fileName = `${folder}/${uuidv4()}-${Date.now()}.jpg`;

    // Upload vers MinIO
    await minioClient.putObject(
      bucketName,
      fileName,
      optimizedBuffer,
      optimizedBuffer.length,
      {
        'Content-Type': 'image/jpeg',
      }
    );

    // Générer l'URL publique
    const url = `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${bucketName}/${fileName}`;

    return url;
  } catch (error) {
    throw new BadRequestError('Image upload failed');
  }
};

export const deleteImage = async (imageUrl: string): Promise<void> => {
  try {
    const fileName = imageUrl.split(`/${bucketName}/`)[1];
    await minioClient.removeObject(bucketName, fileName);
  } catch (error) {
    console.error('Failed to delete image:', error);
  }
};

export const uploadMultipleImages = async (
  files: Express.Multer.File[],
  folder: string = 'items'
): Promise<string[]> => {
  const uploadPromises = files.map((file) => uploadImage(file, folder));
  return Promise.all(uploadPromises);
};
