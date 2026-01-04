import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgetKwUYPdaaef9uC7qrVt7wmtyRGh2NQ",
  authDomain: "tinder-for-trash.firebaseapp.com",
  projectId: "tinder-for-trash",
  storageBucket: "tinder-for-trash.firebasestorage.app",
  messagingSenderId: "123881117144",
  appId: "1:123881117144:web:c6948966d105b9c04acead"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);