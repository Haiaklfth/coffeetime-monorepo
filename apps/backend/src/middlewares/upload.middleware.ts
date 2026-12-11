import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { AppError } from '../core/errors/AppError';

export const backendDirectory = path.resolve(__dirname, '../..');
export const uploadDirectory = path.join(backendDirectory, 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedMimeTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const extension = file.mimetype === 'image/png' ? '.png'
      : file.mimetype === 'image/webp' ? '.webp'
        : '.jpg';
    callback(null, `${Date.now()}-${randomBytes(6).toString('hex')}${extension}`);
  },
});

export const uploadPaymentProof = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new AppError('File harus berupa gambar JPEG, PNG, atau WebP', 400));
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: 'proof', maxCount: 1 },
  { name: 'proofImage', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);
