import React, { useState } from 'react';
import { urlBase64ToUint8Array } from './subscription';

function App() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [message, setMessage] = useState('');

  // This should come from an environment variable in a real app
  // CAUTION: This must match the key you generated on the server!
  // For demo purposes, we used a placeholder. Please ensure you update this.
  const PUBLIC_VAPID_KEY = process.env.REACT_APP_PUBLIC_VAPID_KEY; 

  const handleSubscribe = async () => {
    if (!PUBLIC_VAPID_KEY) {
        setMessage('Error: REACT_APP_PUBLIC_VAPID_KEY is missing in client .env');
        return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY)
      });
      
      // Send subscription to backend
      await fetch('http://localhost:5000/api/notifications/subscribe', {
        method: 'POST',
        body: JSON.stringify(subscription),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      setIsSubscribed(true);
      setMessage('Successfully subscribed to notifications!');
    } catch (error) {
      console.error(error);
      setMessage('Failed to subscribe: ' + error.message);
    }
  };

  const handleSendNotification = async () => {
    try {
      await fetch('http://localhost:5000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify({
          title: "Test Notification",
          body: "Hello from React!",
          url: "http://localhost:3000"
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      setMessage('Notification Triggered!');
    } catch (error) {
        setMessage('Error triggering notification');
    }
  };

  return (
    <div className="App" style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Web Push Notification System</h1>
      <p>Status: {message}</p>
      
      <div style={{ gap: '10px', display: 'flex' }}>
          <button onClick={handleSubscribe} disabled={isSubscribed} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            {isSubscribed ? 'Subscribed' : 'Enable Notifications'}
          </button>

          <button onClick={handleSendNotification} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Send Test Push
          </button>
      </div>
    </div>
  );
}

export default App;
