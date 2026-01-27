const Subscription = require('../models/Subscription');
const pushService = require('../services/push.service');

/**
 * Controller: Handles HTTP requests for notifications.
 * Validation and response formatting happen here.
 */

// POST /subscribe
// Save the subscription object sent by the browser
exports.subscribe = async (req, res) => {
    try {
        const subscription = req.body;

        // Basic validation
        if (!subscription || !subscription.endpoint || !subscription.keys) {
            return res.status(400).json({ error: 'Invalid subscription object' });
        }

        // Use upsert to avoid duplicates if the user re-subscribes
        await Subscription.findOneAndUpdate(
            { endpoint: subscription.endpoint },
            subscription,
            { upsert: true, new: true }
        );

        res.status(201).json({ message: 'Subscription stored successfully.' });
    } catch (error) {
        console.error('Error saving subscription:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /send
// Trigger a push notification to all users
exports.sendBroadcast = async (req, res) => {
    try {
        const { title, body, url } = req.body;

        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body are required' });
        }

        const payload = {
            title,
            body,
            icon: '/icon.png', // This path is relative to the client's public folder
            url: url || '/'
        };

        const result = await pushService.broadcastNotification(payload);

        res.status(200).json({
            message: 'Broadcast process completed',
            stats: result
        });
    } catch (error) {
        console.error('Broadcast failed:', error);
        res.status(500).json({ error: 'Failed to send notifications' });
    }
};
