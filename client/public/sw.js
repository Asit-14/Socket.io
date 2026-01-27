// Service Worker for handling push events

// This event is triggered when the push service sends a notification to this browser.
self.addEventListener('push', function(event) {
  console.log('[Service Worker] Push Received.');
  console.log(`[Service Worker] Push had this data: "${event.data.text()}"`);

  let data = {};
  if (event.data) {
      try {
          data = event.data.json();
      } catch (e) {
          data = { title: 'New Notification', body: event.data.text() };
      }
  }

  const title = data.title || 'Notification';
  const options = {
    body: data.body || 'You have a new message.',
    icon: data.icon || '/icon.png',
    badge: '/badge.png',
    data: {
        url: data.url || '/'
    }
  };

  // Keep the service worker alive until the notification is shown.
  event.waitUntil(self.registration.showNotification(title, options));
});

// Use 'notificationclick' to handle user interaction (e.g., opening a URL).
self.addEventListener('notificationclick', function(event) {
  console.log('[Service Worker] Notification click Received.');

  event.notification.close();

  // Open the URL sent in the data
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});
