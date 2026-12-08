/**
 * Centralized Error Handler Middleware
 * Catches all errors passed via next(err) and standardizes the JSON response.
 */

const errorHandler = (err, req, res, next) => {
    console.log(`[Error] ${err.message}`, err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        error: {
            status: statusCode,
            message: message,
            ...(process.env.NODE_ENV === 'development' && {stack: err.stack}),
        },
    });
};

module.exports = errorHandler;