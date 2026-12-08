
// FWC
const rateLimit = require('express-rate-limit');
const {RateLimiterRedis} = require('rate-limiter-flexible');
const redisClient = require('./redisClient');

const aiLimiter = rateLimit({
    windowMs: 15*60*1000, //15min
    max: 50,
    standardHeaders: true, // return rate limit info in the RateLimit-* headers
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many AI requests'
    }
});

const tokenBucketLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    points: 5, // Max bucket capacity
    duration: 60 // full refill time in sec,
    execClient: false
});

const aiTokenBucketMiddleware = async (req, res, next) => {
    try {
        await tokenBucketLimiter.consume(req.user.userId, 1);
        next();
    }catch(err) {
        res.status(429).json({
            success: false,
            error: 'Too many requests'
        });
    }
}

module.exports = aiLimiter;