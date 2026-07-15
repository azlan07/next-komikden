const rateLimitStore = new Map();

export function rateLimit({ windowMs = 60000, max = 5, keyGenerator } = {}) {
  return (identifier) => {
    const key = keyGenerator ? keyGenerator(identifier) : identifier;
    const now = Date.now();

    if (!rateLimitStore.has(key)) {
      rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
      return { success: true, remaining: max - 1 };
    }

    const record = rateLimitStore.get(key);

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return { success: true, remaining: max - 1 };
    }

    if (record.count >= max) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      return { success: false, remaining: 0, retryAfter };
    }

    record.count++;
    return { success: true, remaining: max - record.count };
  };
}

// Cleanup stale entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }, 300000);
}
