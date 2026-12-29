import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

// Initialize Firebase
console.log("Firebase.js file loaded!");
const app = initializeApp(firebaseConfig);

// Initialize Authentication
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

// Make services accessible to other scripts
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDB = db;

console.log("CareReach Firebase connected successfully!");
console.log("Authentication initialized!");
console.log("Cloud Firestore initialized!");
export { app, auth, db };