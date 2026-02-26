const Redis = require('ioredis');

const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
});

const generateCacheKey = (topic, tone, depth) => {
    return `post_cache:${Buffer.from(`${topic}-${tone}-${depth}`).toString('base64')}`;
};

const getCachedPost = async (topic, tone, depth) => {
    const key = generateCacheKey(topic, tone, depth);
    return await redis.get(key);
};

const setCachedPost = async (topic, tone, depth, content) => {
    const key = generateCacheKey(topic, tone, depth);
    await redis.set(key, content, 'EX', 86400); // 24 hours expiry
};

module.exports = { getCachedPost, setCachedPost, redis };
