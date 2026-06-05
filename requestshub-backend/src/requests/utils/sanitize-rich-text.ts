import sanitizeHtml from 'sanitize-html';

export function sanitizeRichText(input?: string | null) {
    if (!input) {
        return null;
    }

    const sanitized = sanitizeHtml(input, {
        allowedTags: [
            'p',
            'br',
            'strong',
            'b',
            'em',
            'i',
            'u',
            'ul',
            'ol',
            'li',
            'blockquote',
            'code',
            'pre',
            'a',
            'hr',
        ],
        allowedAttributes: {
            a: ['href', 'target', 'rel'],
        },
        allowedSchemes: ['http', 'https', 'mailto', 'tel'],
        transformTags: {
            a: sanitizeHtml.simpleTransform('a', {
                target: '_blank',
                rel: 'noopener noreferrer',
            }),
        },
    });

    const trimmed = sanitized.trim();
    return trimmed.length > 0 ? trimmed : null;
}
