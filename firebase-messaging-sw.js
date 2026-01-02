// Give the service worker access to Firebase Messaging.
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker
const firebaseConfig = {
  apiKey: "AIzaSyBYFxsxztVtOR9a2HnbB9fTmO-olNRejUA",
  authDomain: "usd-followjetmart.firebaseapp.com",
  projectId: "usd-followjetmart",
  storageBucket: "usd-followjetmart.firebasestorage.app",
  messagingSenderId: "1052604539346",
  appId: "1:1052604539346:web:0130c2aa68bfb31ee6680b",
  measurementId: "G-4S306FJVB5"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/favicon.ico' // Optional: Add an icon
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
