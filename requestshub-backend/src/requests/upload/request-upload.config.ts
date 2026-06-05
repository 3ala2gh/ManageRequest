import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import type { AuthenticatedRequest } from '../../auth/types/authenticated-request.type';

export const UPLOADS_DIR_NAME = 'Uploads';
const UPLOADS_DIR_PATH = join(process.cwd(), UPLOADS_DIR_NAME);

export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;
export const INVALID_FILE_UPLOAD_MESSAGE =
    'Invalid file upload. Only PDF and image files are allowed';
export const FILE_SIZE_LIMIT_MESSAGE = 'File exceeds size limit';

export type RequestWithUploadValidationError = AuthenticatedRequest & {
    fileValidationError?: string;
};

function ensureUploadsDirectory(): void {
    if (!existsSync(UPLOADS_DIR_PATH)) {
        mkdirSync(UPLOADS_DIR_PATH, { recursive: true });
    }
}

export function isAllowedAttachmentMimeType(mimetype: string): boolean {
    return mimetype === 'application/pdf' || mimetype.startsWith('image/');
}

export const requestAttachmentUploadOptions: MulterOptions = {
    storage: diskStorage({
        destination: (_req, _file, cb) => {
            ensureUploadsDirectory();
            cb(null, UPLOADS_DIR_PATH);
        },
        filename: (_req, file, cb) => {
            const unique = randomUUID();
            const extension = extname(file.originalname || '').toLowerCase();
            cb(null, `${unique}${extension}`);
        },
    }),
    limits: {
        files: 1,
        fileSize: MAX_ATTACHMENT_SIZE_BYTES,
    },
    fileFilter: (req, file, cb) => {
        if (isAllowedAttachmentMimeType(file.mimetype)) {
            cb(null, true);
            return;
        }

        (req as RequestWithUploadValidationError).fileValidationError =
            INVALID_FILE_UPLOAD_MESSAGE;
        cb(null, false);
    },
};

export function buildAttachmentPath(filename: string): string {
    return `${UPLOADS_DIR_NAME}/${filename}`;
}

// removing spaces and weird character from uploaded Client File
export function sanitizeFilename(name: string): string {
    return name
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9.\-_]/g, '')
        .toLowerCase();
}
