const { uuidv4 } = require('uuid');

const requestIdMiddleware = (req, res, next) => {

    // check if client passed an id, otherwise generate it from uuid
    req.id = req.headers['x-request-id'] || uuidv4();

    res.setHeader('X-Request-ID', req.id);

    next();
}

module.exports = requestIdMiddleware;