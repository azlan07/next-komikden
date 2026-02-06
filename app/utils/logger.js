/**
 * Environment-aware Logger Utility
 * Hanya menampilkan log di development mode
 */

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Logger object dengan method yang sama seperti console
 */
const logger = {
    log: (...args) => {
        if (isDevelopment) {
            console.log(...args);
        }
    },

    info: (...args) => {
        if (isDevelopment) {
            console.info(...args);
        }
    },

    warn: (...args) => {
        if (isDevelopment) {
            console.warn(...args);
        }
    },

    error: (...args) => {
        // Error tetap di-log di production untuk debugging critical issues
        console.error(...args);
    },

    debug: (...args) => {
        if (isDevelopment) {
            console.debug(...args);
        }
    },

    // Helper untuk conditional logging
    dev: (...args) => {
        if (isDevelopment) {
            console.log('[DEV]', ...args);
        }
    }
};

export default logger;
