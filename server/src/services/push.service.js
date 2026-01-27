const webpush = require('../config/vapid');
const Subscription = require('../models/Subscription');

/**
 * Service to handle push notification logic.
 * Encapsulates the interaction with the 'web-push' library and subscription management.
 */
class PushService {
    
    /**
     * Send a notification to a specific subscription.
     * Handles errors like 410 (Gone) by removing invalid subscriptions.
     */
    async sendNotification(subscription, payload) {
        try {
            await webpush.sendNotification(subscription, JSON.stringify(payload));
            return { success: true };
        } catch (error) {
            if (error.statusCode === 410 || error.statusCode === 404) {
                // Subscription is gone or invalid (user revoked permission or cleared data).
                // Clean up the database to maintain hygiene.
                console.log(`Subscription ${subscription.endpoint} expired or invalid. Removing from DB.`);
                await Subscription.findOneAndDelete({ endpoint: subscription.endpoint });
                return { success: false, status: 'removed' };
            } else {
                console.error('Error sending notification:', error);
                throw error;
            }
        }
    }

    /**
     * Broadcast a notification to all active subscribers.
     */
    async broadcastNotification(payload) {
        // Fetch all subscriptions
        const subscriptions = await Subscription.find();
        
        console.log(`Starting broadcast to ${subscriptions.length} subscribers...`);

        const promises = subscriptions.map(sub => 
            this.sendNotification(sub, payload)
                .catch(err => ({ success: false, error: err }))
        );

        // Wait for all to complete
        const results = await Promise.all(promises);
        
        const successCount = results.filter(r => r.success).length;
        const removedCount = results.filter(r => r.status === 'removed').length;

        return {
            total: subscriptions.length,
            sent: successCount,
            removed: removedCount
        };
    }
}

module.exports = new PushService();
