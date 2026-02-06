/**
 * Input Sanitization Utility
 * Mencegah XSS dan injection attacks
 */

/**
 * Sanitize string input dengan menghapus HTML tags dan special characters berbahaya
 * @param {string} input - Input string yang akan di-sanitize
 * @returns {string} - String yang sudah di-sanitize
 */
export function sanitizeString(input) {
    if (typeof input !== 'string') {
        return '';
    }

    // Remove HTML tags
    let sanitized = input.replace(/<[^>]*>/g, '');

    // Remove script tags and content
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

    // Trim whitespace
    sanitized = sanitized.trim();

    return sanitized;
}

/**
 * Sanitize username - hanya alphanumeric dan underscore
 * @param {string} username - Username yang akan di-sanitize
 * @returns {string} - Username yang sudah di-sanitize
 */
export function sanitizeUsername(username) {
    if (typeof username !== 'string') {
        return '';
    }

    // Hanya allow a-z, A-Z, 0-9, dan underscore
    return username.replace(/[^a-zA-Z0-9_]/g, '');
}

/**
 * Sanitize manga/chapter ID - hanya alphanumeric dan dash
 * @param {string} id - ID yang akan di-sanitize
 * @returns {string} - ID yang sudah di-sanitize
 */
export function sanitizeId(id) {
    if (typeof id !== 'string') {
        return '';
    }

    // Hanya allow a-z, A-Z, 0-9, dash, dan underscore
    return id.replace(/[^a-zA-Z0-9\-_]/g, '');
}

/**
 * Sanitize email address
 * @param {string} email - Email yang akan di-sanitize
 * @returns {string} - Email yang sudah di-sanitize
 */
export function sanitizeEmail(email) {
    if (typeof email !== 'string') {
        return '';
    }

    // Basic email sanitization - remove dangerous characters
    let sanitized = email.toLowerCase().trim();
    sanitized = sanitized.replace(/[<>'"]/g, '');

    return sanitized;
}

/**
 * Sanitize object dengan memanggil sanitizer yang sesuai untuk setiap field
 * @param {Object} obj - Object yang akan di-sanitize
 * @param {Object} schema - Schema yang mendefinisikan sanitizer untuk setiap field
 * @returns {Object} - Object yang sudah di-sanitize
 */
export function sanitizeObject(obj, schema) {
    const sanitized = {};

    for (const [key, sanitizer] of Object.entries(schema)) {
        if (obj[key] !== undefined) {
            sanitized[key] = sanitizer(obj[key]);
        }
    }

    return sanitized;
}

/**
 * Validate dan sanitize URL
 * @param {string} url - URL yang akan di-validate
 * @returns {string|null} - URL yang valid atau null
 */
export function sanitizeUrl(url) {
    if (typeof url !== 'string') {
        return null;
    }

    try {
        const parsed = new URL(url);
        // Hanya allow http dan https
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
        return null;
    } catch {
        return null;
    }
}
