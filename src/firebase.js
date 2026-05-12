import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyBgHc8hehxl3sCExcvyGo1RjpkAqIe68dY",
    authDomain: "event-ticket-booking-907d4.firebaseapp.com",
    projectId: "event-ticket-booking-907d4",
    storageBucket: "event-ticket-booking-907d4.firebasestorage.app",
    messagingSenderId: "1079250920698",
    appId: "1:1079250920698:web:05bb65df7a355a70885543",
    measurementId: "G-0156HJGRYM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Export services for use in the app
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
