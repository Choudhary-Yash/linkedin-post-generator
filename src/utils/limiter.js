const rateLimit = require('express-rate-limit');

// General API limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' }
});

// Stricter limiter for Generation endpoint (Expensive AI calls)
const generationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // Limit each IP to 20 generations per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Generation limit exceeded (20/hour). upgrade to Pro for more.' }
});

module.exports = { apiLimiter, generationLimiter };
