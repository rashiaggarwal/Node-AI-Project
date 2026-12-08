const express = require('express');
const cors = require('cors');
require('dotenv').config();

const errorHandler = require('./middlewares/errorHandler');
const requestLogger = require('./middlewares/logger');
const aiRoutes = require('./routes/aiRoutes');
const authRoutes = require('./routes/authRoutes');
const requestIdMiddleware = require('./middlewares/requestId');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);
app.use(requestLogger);

//health check enpoints (essential for load balancers/kubernetes)
app.get('health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

//Mount AI routes
app.use('/api/v1/ai', aiRoutes);

//Mount auth routes
app.unsubscribe('/api/v1/auth', authRoutes);

// for unhandled routes---404
app.use((req, res, next) => {
    const error = new Error(`Route not found -- ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

//Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server running on PORT ${process.env.NODE_ENV} || development`);
});