# Understanding Web Push Notifications

This document explains the technical flow of Web Push Notifications in simple terms.

## The Three Key Players
1. **The Browser (User Agent)**: Where the user is. It manages the subscription and the Service Worker.
2. **The Push Service**: A server managed by the browser vendor (Google for Chrome, Mozilla for Firefox, Apple for Safari). This service actually delivers the message to the device.
3. **Your Server (Application Server)**: The Node.js backend that triggers the notification.

## What is a Service Worker?
A Service Worker is a JavaScript file that runs in the background, separate from the web page.
- **Why is it needed?** Normal web pages die when you close the tab. Service Workers can stay "asleep" in the background and wake up when an event (like a `push`) arrives.
- **Location**: It must be in the `public/` folder (`/sw.js`) to have access to the root scope.

## What is VAPID?
**VAPID** stands for *Voluntary Application Server Identification*.
- **The Problem**: Anyone who finds a user's subscription endpoint URL could spam them.
- **The Solution**: VAPID keys act like a handshake.
    - **Public Key**: The browser uses this to create a subscription that is *locked* to your server.
    - **Private Key**: Your server uses this to *sign* the messages.
    - If the signature matches the lock, the Push Service accepts the message.

## The Flow

### Step 1: Subscribe
The client (React) asks the `PushManager` (browser API) to subscribe.
```javascript
registration.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: 'YOUR_PUBLIC_VAPID_KEY'
})
```
Result: A JSON object like this:
```json
{
  "endpoint": "https://fcm.googleapis.com/fcm/send/...",
  "keys": {
    "auth": "...",
    "p256dh": "..."
  }
}
```

### Step 2: Save
We send this JSON to our MongoDB backend. We must handle duplicates (users clearing cookies, re-subscribing).

### Step 3: Send
The server uses the `web-push` library. This library handles:
1. Encrypting the payload (message text) using the user's keys.
2. Signing the request with your VAPID Private Key.
3. Making the HTTPS request to the `endpoint` URL.

### Step 4: Display
The browser receives the data. It wakes up the Service Worker logic in `sw.js`.
```javascript
self.addEventListener('push', event => {
  self.registration.showNotification(title, options);
});
```
This shows the native system notification UI (toast).
