
/* =========================================
   CAREREACH - USER AUTHENTICATION
========================================= */

import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// =========================================
// 1. USER REGISTRATION
// =========================================

export async function registerUser(name, email, password) {

    try {

        if (!name || !email || !password) {
            throw new Error("Please fill in all fields.");
        }

        if (password.length < 6) {
            throw new Error("Password must contain at least 6 characters.");
        }

        const result = await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
        );

        const user = result.user;

        await updateProfile(user, {
            displayName: name.trim()
        });

        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            name: name.trim(),
            email: user.email,
            role: "user",
            createdAt: serverTimestamp()
        });

        console.log("CareReach account created:", user.uid);

        return {
            success: true,
            message: "Registration successful!",
            user
        };

    } catch (error) {

        console.error("Registration error:", error);

        return {
            success: false,
            message: getAuthErrorMessage(error.code, error.message)
        };

    }

}


// =========================================
// 2. USER LOGIN
// =========================================

export async function loginUser(email, password) {

    try {

        const result = await signInWithEmailAndPassword(
            auth,
            email.trim(),
            password
        );

        console.log("User logged in:", result.user.uid);

        return {
            success: true,
            message: "Login successful!",
            user: result.user
        };

    } catch (error) {

        console.error("Login error:", error);

        return {
            success: false,
            message: getAuthErrorMessage(error.code, error.message)
        };

    }

}


// =========================================
// 3. USER LOGOUT
// =========================================

export async function logoutUser() {

    try {

        await signOut(auth);

        console.log("User logged out.");

        return {
            success: true,
            message: "Logged out successfully."
        };

    } catch (error) {

        console.error("Logout error:", error);

        return {
            success: false,
            message: "Unable to log out. Please try again."
        };

    }

}


// =========================================
// 4. AUTHENTICATION STATE
// =========================================

export function observeAuthState(callback) {

    return onAuthStateChanged(auth, user => {

        console.log(
            user
                ? "CareReach user authenticated."
                : "No user currently logged in."
        );

        callback(user);

    });

}


// =========================================
// 5. ERROR MESSAGES
// =========================================

function getAuthErrorMessage(code, fallback) {

    const messages = {

        "auth/email-already-in-use":
            "This email is already registered.",

        "auth/invalid-email":
            "Please enter a valid email address.",

        "auth/weak-password":
            "Please choose a stronger password.",

        "auth/invalid-credential":
            "Incorrect email or password.",

        "auth/user-not-found":
            "No account found for this email.",

        "auth/too-many-requests":
            "Too many attempts. Please try again later.",

        "auth/network-request-failed":
            "Network error. Check your internet connection."

    };

    return messages[code] || fallback || "Authentication failed.";

}


// =========================================
// 6. GLOBAL AUTHENTICATION API
// =========================================

window.CareReachAuth = {

    registerUser,
    loginUser,
    logoutUser,
    observeAuthState

};

console.log("CareReach Authentication Module Loaded!");
