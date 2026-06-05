import { z } from 'zod';
import {
    OTHER_PAGE_VALUE,
    REQUEST_PRIORITY_VALUES,
    REQUEST_TYPE_VALUES,
} from '../../constants/Request/requestConstant';

const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;
const INVALID_FILE_UPLOAD_MESSAGE =
    'Invalid file upload. Only PDF and image files are allowed';
const FILE_SIZE_LIMIT_MESSAGE = 'File exceeds size limit';

const requestTypeEnum = z.enum(REQUEST_TYPE_VALUES, {
    message: 'Invalid request type',
});

const requestPriorityEnum = z.enum(REQUEST_PRIORITY_VALUES, {
    message: 'Invalid priority',
});

const attachmentSchema = z.preprocess(
    (value) => {
        if (value === undefined || value === null) {
            return undefined;
        }
        if (typeof FileList !== 'undefined' && value instanceof FileList) {
            return value.length > 0 ? (value.item(0) ?? undefined) : undefined;
        }
        return value;
    },

    z
        .custom<File | undefined>((value) => {
            if (value === undefined || value === null) {
                return true;
            }
            return typeof File !== 'undefined' && value instanceof File;
        }, 'Invalid attachment')
        .refine(
            (value) =>
                value === undefined ||
                value.type === 'application/pdf' ||
                value.type.startsWith('image/'),
            INVALID_FILE_UPLOAD_MESSAGE,
        )
        .refine(
            (value) =>
                value === undefined || value.size <= MAX_ATTACHMENT_SIZE_BYTES,
            FILE_SIZE_LIMIT_MESSAGE,
        )
        .optional(),
);

export const requestSchema = z.object({
    requestType: z
        .string()
        .min(1, 'Request Type is required')
        .pipe(requestTypeEnum),
    requestTitle: z
        .string()
        .min(1, 'Request Title is required')
        .max(40, 'Request Title must be at most 40 characters'),
    pages: z
        .array(z.number().int('Invalid page selection'))
        .min(1, 'At least one page must be selected')
        .refine(
            (value) => !(value.includes(OTHER_PAGE_VALUE) && value.length > 1),
            'Other cannot be combined with selected pages',
        ),

    priority: z
        .string()
        .min(1, 'Priority is required')
        .pipe(requestPriorityEnum),
   moreInformation: z.string().max(20000, 'More information is too long').optional(),

    attachment: attachmentSchema,
});

export type RequestFormInput = z.input<typeof requestSchema>;
export type RequestFormData = z.output<typeof requestSchema>;
