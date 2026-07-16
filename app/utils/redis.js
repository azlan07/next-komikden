let redis = null;

if (process.env.REDIS_URL) {
  try {
    const Redis = (await import('ioredis')).default;
    redis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
      lazyConnect: true
    });
    
    redis.on('error', (err) => {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Redis connection error:', err.message);
      }
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to initialize Redis client:', error.message);
    }
  }
}

export const getCachedData = async (key) => {
  if (!redis) return null;
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
};

export const setCachedData = async (key, data, ttlSeconds = 1800) => {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
  } catch (error) {
    console.error('Redis SET error:', error);
  }
};

export default redis;
