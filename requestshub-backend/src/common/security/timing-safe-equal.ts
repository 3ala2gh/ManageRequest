import { createHash, timingSafeEqual } from 'crypto';

export const safeSecretEqual = (a?: string | null, b?: string | null) => {
    const digestA = createHash('sha256').update(a ?? '', 'utf8').digest();
    const digestB = createHash('sha256').update(b ?? '', 'utf8').digest();

    return timingSafeEqual(digestA, digestB);
};
