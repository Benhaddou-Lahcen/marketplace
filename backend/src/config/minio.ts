import { Client } from 'minio';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const bucketName = process.env.MINIO_BUCKET_NAME || 'rental-uploads';

// Politique d'accès public pour le bucket
const publicPolicy = {
  Version: '2012-10-17',
  Statement: [
    {
      Effect: 'Allow',
      Principal: { AWS: ['*'] },
      Action: ['s3:GetObject'],
      Resource: [`arn:aws:s3:::${bucketName}/*`],
    },
  ],
};

// Créer le bucket s'il n'existe pas et définir la politique
const initializeBucket = async () => {
  try {
    const exists = await minioClient.bucketExists(bucketName);
    
    if (!exists) {
      await minioClient.makeBucket(bucketName, 'us-east-1');
      console.log(`✅ MinIO bucket "${bucketName}" created`);
    } else {
      console.log(`✅ MinIO bucket "${bucketName}" exists`);
    }

    // Définir la politique publique pour le bucket
    await minioClient.setBucketPolicy(bucketName, JSON.stringify(publicPolicy));
    console.log(`✅ MinIO bucket policy set to public`);
  } catch (error) {
    console.error('❌ MinIO initialization error:', error);
  }
};

// Initialiser le bucket au démarrage
initializeBucket();

export { minioClient, bucketName };
