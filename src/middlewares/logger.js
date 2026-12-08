const crypto = require('crypto');

const requestLogger = (req, res, next) => {
    req.id = crypto.randomUUID();
    res.setHeader('X-Request-Id', req.id);

    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now()-start;
        console.log(`[${new Date().toISOString()}] [Req: ${req.id}] ${req.method} ${req.originalUrl} -> Status: ${res.statusCode}`);
    });
    next();
}

module.exports = requestLogger;