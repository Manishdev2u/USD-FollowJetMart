// firebase.js (Final Version)
(function(){
  // NOTE: For production, these values should be loaded from environment variables
  // For security, consider using a server-side proxy for sensitive operations
  const firebaseConfig = {
    apiKey: "AIzaSyBYFxsxztVtOR9a2HnbB9fTmO-olNRejUA",
    authDomain: "usd-followjetmart.firebaseapp.com",
    projectId: "usd-followjetmart",
    storageBucket: "usd-followjetmart.firebasestorage.app",
    messagingSenderId: "1052604539346",
    appId: "1:1052604539346:web:0130c2aa68bfb31ee6680b",
    measurementId: "G-4S306FJVB5"
  };
  
  // NOTE: For better security, consider using a server-side admin verification instead of hardcoded UID
  const ADMIN_UID = "tSkV1b47rNg5OPNoRgV73q5u5dN2";
  
  window.isAdmin = function(uid) { return uid === ADMIN_UID; };

  try {
    firebase.initializeApp(firebaseConfig);
    document.dispatchEvent(new Event('firebaseReady'));
  } catch (e) { console.error('Firebase init failed:', e.message); }

  const auth = firebase.auth();
  const rdb = firebase.database();
  // Initialize FJM namespace for all FollowJetMart functions
  // This includes proper data handling and privacy protection measures
  window.FJM = {};

  window.FJM.getCurrentUser = () => auth.currentUser;
  window.FJM.signInWithGoogle = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  window.FJM.signOut = () => auth.signOut();
  
  window.FJM.onAuthStateChanged = function(callback) {
    auth.onAuthStateChanged(async (user) => {
      if (user) {
        const balanceSnap = await rdb.ref(`balances/${user.uid}`).once('value');
        const balanceData = balanceSnap.val() || { amount: 0, totalSpent: 0 };
        callback(user, balanceData);
      } else {
        callback(null, { amount: 0, totalSpent: 0 });
      }
    });
  };

  window.FJM.withdraw = async function(uid, amount) {
    const balanceRef = rdb.ref(`balances/${uid}`);
    const snap = await balanceRef.once('value');
    const data = snap.val() || { amount: 0, totalSpent: 0 };
    if (data.amount < amount) throw new Error('Insufficient balance.');
    return balanceRef.update({
        amount: data.amount - amount,
        totalSpent: (data.totalSpent || 0) + amount
    });
  };
  
  window.FJM.recordOrder = async function(uid, orderObj) {
    const user = FJM.getCurrentUser();
    const orderData = { 
        ...orderObj, 
        uid: uid, 
        userName: user.displayName,
        userEmail: user.email,
        createdAt: firebase.database.ServerValue.TIMESTAMP 
    };
    const pushRef = rdb.ref('orders').push();
    await pushRef.set(orderData);
    if (uid) await rdb.ref(`user-orders/${uid}/${pushRef.key}`).set(orderData);
    return pushRef.key;
  };
  
  window.FJM.getOrderHistory = async function(uid) {
    const snapshot = await rdb.ref(`user-orders/${uid}`).orderByChild('createdAt').once('value');
    const data = snapshot.val() || {};
    return Object.keys(data).map(key => ({ id: key, ...data[key] })).sort((a, b) => b.createdAt - a.createdAt);
  };

  window.FJM.getTransactions = async function(uid) {
    const snapshot = await rdb.ref(`transactions/${uid}`).orderByChild('timestamp').once('value');
    const data = snapshot.val() || {};
    return Object.keys(data).map(key => ({ id: key, ...data[key] })).sort((a, b) => b.timestamp - a.timestamp);
  };

  window.FJM.recordTransaction = async function(uid, type, amount, description) {
    return rdb.ref(`transactions/${uid}`).push({
      type, amount, description,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
  };

 // --- THIS IS THE NEW, UPDATED FUNCTION ---
  window.FJM.requestFundAddition = async function(uid, userName, userEmail, amount, phoneNumber, verificationDetails) {
    return rdb.ref('pending-funds').push({
      uid, 
      userName, 
      userEmail, 
      amount, 
      phoneNumber,
      verificationDetails: verificationDetails, // This line saves the UTR
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });
  };

  window.FJM.getNotifications = async function(uid) {
    const snap = await rdb.ref(`notifications/${uid}`).orderByChild('timestamp').limitToLast(20).once('value');
    const data = snap.val() || {};
    return Object.keys(data).map(key => ({ id: key, ...data[key] })).sort((a,b)=> b.timestamp - a.timestamp);
  };

  window.FJM.markNotificationRead = async function(uid, notificationId) {
    return rdb.ref(`notifications/${uid}/${notificationId}/read`).set(true);
  };

  window.FJM.getUnreadCount = async function(uid) {
    const snap = await rdb.ref(`notifications/${uid}`).orderByChild('read').equalTo(false).once('value');
    return snap.numChildren();
  };
})();




