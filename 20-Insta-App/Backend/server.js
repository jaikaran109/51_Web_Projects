
const express = require('express');
require('dotenv').config();

const connectDB = require('./config/db');
const postRoutes = require('./routes/feedRoutes');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

app.use(helmet());
app.use(express.json());

// Comma-separated list of allowed frontend origins.
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        // Allow requests without an Origin header.
        callback(null, !origin || allowedOrigins.includes(origin));
    },
}));

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many requests, try again later' },
}));

app.use(postRoutes);

// Read port from environment variables.
const PORT = process.env.PORT || 5050;

// Connect to MongoDB before starting the server.
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server Listening at port: ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
