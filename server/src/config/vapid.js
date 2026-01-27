const webpush = require('web-push');
require('dotenv').config();

// VAPID keys (Voluntary Application Server Identification)
// allow the push service to attribute the notification to your server.
// They prevent unauthorized parties from sending notifications to your users.

// In a production scenario, strictly keep the Private Key secret env var.
const publicVapidKey = process.env.PUBLIC_VAPID_KEY;
const privateVapidKey = process.env.PRIVATE_VAPID_KEY;

if (!publicVapidKey || !privateVapidKey) {
    console.error("VAPID Keys are missing! Please set them in .env file.");
    // We don't exit here to allow the server to start, but push won't work.
} else {
    // Identify our server to the Push Service (e.g., Google FCM, Mozilla Autopush)
    webpush.setVapidDetails(
        'mailto:admin@example.com', // Contact info for the push service admin
        publicVapidKey,
        privateVapidKey
    );
}

module.exports = webpush;
