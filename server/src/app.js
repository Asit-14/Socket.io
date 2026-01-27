const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const notificationRoutes = require('./routes/notification.routes');

// Initialize Express App
const app = express();

// Connect to Database
connectDB();

// Middleware
// Enable CORS to allow requests from our React frontend (running on a different port in dev)
app.use(cors()); 

// Parse JSON bodies (as sent by API clients)
app.use(express.json());

// Routes
app.use('/api/notifications', notificationRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date() });
});

module.exports = app;
