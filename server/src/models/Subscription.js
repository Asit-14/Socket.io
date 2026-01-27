const mongoose = require('mongoose');

// The PushSubscription interface matches the standard W3C Push API structure.
// This is exactly what `serviceWorkerRegistration.pushManager.subscribe()` returns in the browser.
const SubscriptionSchema = new mongoose.Schema({
    endpoint: {
        type: String,
        required: true,
        unique: true // Prevent duplicate subscriptions for the same browser session
    },
    expirationTime: {
        type: Number,
        default: null
    },
    keys: {
        p256dh: {
            type: String, // Elliptic curve Diffie-Hellman public key
            required: true
        },
        auth: {
            type: String, // Authentication secret
            required: true
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Subscription', SubscriptionSchema);
