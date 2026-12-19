import crypto from 'crypto';
import { Request } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';

export const UPLOAD_DIR = '/tmp/penginapan-uploads';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export class UploadHelper {
  public readonly upload: multer.Multer;

  constructor() {
    const storage = multer.diskStorage({
      destination: (_req, _file, cb) => {
        if (!fs.existsSync(UPLOAD_DIR)) {
          fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }
        cb(null, UPLOAD_DIR);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
        cb(null, `${crypto.randomUUID()}${safeExt}`);
      },
    });

    const fileFilter = (
      _req: Request,
      file: Express.Multer.File,
      cb: multer.FileFilterCallback,
    ): void => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (ALLOWED_MIMES.has(file.mimetype) && ALLOWED_EXTENSIONS.has(ext)) {
        cb(null, true);
      } else {
        cb(
          new Error(
            'Only valid image files (JPEG, JPG, PNG, WebP, GIF) are allowed.',
          ),
        );
      }
    };

    this.upload = multer({
      storage,
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    });
  }
}

export const uploadHelper = new UploadHelper();
export const upload = uploadHelper.upload;
