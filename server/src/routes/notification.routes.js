const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');

// Route to subscribe a client (browser) for push notifications
router.post('/subscribe', notificationController.subscribe);

// Route to trigger a broadcast notification to all subscribers
router.post('/send', notificationController.sendBroadcast);

module.exports = router;
