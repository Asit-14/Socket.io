# Web Push Notification System

A production-ready full-stack application demonstrating how to implement **Web Push Notifications** using Node.js, React, and MongoDB.

## Technologies

- **Backend**: Node.js, Express, MongoDB (Mongoose), `web-push` library.
- **Frontend**: React (Create React App structure), Service Workers.
- **Security**: VAPID (Voluntary Application Server Identification) for secure push delivery.

## Project Structure

```
web-push-notification-system/
├── server/                 # Backend API
│   ├── src/
│   │   ├── config/         # DB and VAPID configuration
│   │   ├── controllers/    # Request handlers (clean architecture)
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API route definitions
│   │   ├── services/       # Business logic (Push sending)
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Entry point
│   └── package.json
├── client/                 # React Frontend
│   ├── public/             # Static files (Service Worker lives here)
│   │   └── sw.js           # Service Worker file (Handles background push events)
│   ├── src/                # React components
│   └── package.json
└── docs/                   # Documentation
```

## Setup & Installation

### 1. Prerequisites
- Node.js (v14+)
- MongoDB (running locally or cloud URI)

### 2. Generate VAPID Keys
To prevent unauthorized push messages, you need VAPID keys.
Open a terminal and run:
```bash
npx web-push generate-vapid-keys
```
Copy the **Public** and **Private** keys.

### 3. Backend Setup
1. Navigate to `server/`.
2. Install dependencies:
   ```bash
   cd server
   npm install
   ```
3. Configure Environment:
   Rename `.env.example` to `.env` and paste your VAPID keys and Mongo URI.
   ```env
   PUBLIC_VAPID_KEY=your_public_key_here
   PRIVATE_VAPID_KEY=your_private_key_here
   ```
4. Start Server:
   ```bash
   npm run dev
   ```

### 4. Frontend Setup
1. Navigate to `client/`.
2. Install dependencies:
   ```bash
   cd client
   npm install
   ```
3. Configure Environment:
   Create `.env` file in `client/` root.
   ```env
   REACT_APP_PUBLIC_VAPID_KEY=your_public_key_here
   ```
   *Note: This must match the Public Key in the server `.env`.*

4. Start Client:
   ```bash
   npm start
   ```

##  How It Works (End-to-End)

1. **User Visits App**: The React app loads.
2. **Permission Request**: User clicks "Enable Notifications". Browser asks for permission.
3. **Subscription Generaration**:
   - The browser contacts the Push Service (e.g., FCM for Chrome).
   - It returns a `PushSubscription` object containing an endpoint URL and encryption keys.
4. **Storage**: The app sends this subscription to our Node.js backend (`/subscribe`), which saves it to MongoDB.
5. **Sending Push**:
   - Admin triggers `/send` API.
   - Server uses `web-push` library and VAPID Private Key to sign the message.
   - Server sends the encrypted payload to the Push Service endpoint.
6. **Delivery**:
   - Push Service wakes up the browser (even if tab is closed).
   - **Service Worker (`sw.js`)** receives the `push` event.
   - Service Worker displays the system notification.
