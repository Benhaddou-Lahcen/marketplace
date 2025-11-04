"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMultipleImages = exports.deleteImage = exports.uploadImage = void 0;
const sharp_1 = __importDefault(require("sharp"));
const minio_1 = require("../config/minio");
const uuid_1 = require("uuid");
const errors_1 = require("../utils/errors");
const uploadImage = async (file, folder = 'items') => {
    try {
        // Optimiser l'image avec sharp
        const optimizedBuffer = await (0, sharp_1.default)(file.buffer)
            .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 85 })
            .toBuffer();
        const fileName = `${folder}/${(0, uuid_1.v4)()}-${Date.now()}.jpg`;
        // Upload vers MinIO
        await minio_1.minioClient.putObject(minio_1.bucketName, fileName, optimizedBuffer, optimizedBuffer.length, {
            'Content-Type': 'image/jpeg',
        });
        // Générer l'URL publique
        const url = `${process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${minio_1.bucketName}/${fileName}`;
        return url;
    }
    catch (error) {
        throw new errors_1.BadRequestError('Image upload failed');
    }
};
exports.uploadImage = uploadImage;
const deleteImage = async (imageUrl) => {
    try {
        const fileName = imageUrl.split(`/${minio_1.bucketName}/`)[1];
        await minio_1.minioClient.removeObject(minio_1.bucketName, fileName);
    }
    catch (error) {
        console.error('Failed to delete image:', error);
    }
};
exports.deleteImage = deleteImage;
const uploadMultipleImages = async (files, folder = 'items') => {
    const uploadPromises = files.map((file) => (0, exports.uploadImage)(file, folder));
    return Promise.all(uploadPromises);
};
exports.uploadMultipleImages = uploadMultipleImages;
//# sourceMappingURL=uploadService.js.map