const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if(!token) {
        const err = new Error('Access denied');
        err.statusCode = 401;
        return next(err);
    }

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if(err) {
            const error = new Error('Invalid Token');
            error.statusCode = 403;
            return next(error);
        }

        req.user = user;
        next();
    })
}

module.exports = authenticateToken;