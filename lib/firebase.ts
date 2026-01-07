
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { FIREBASE_CONFIG } from "../constants";

// Check if app is already initialized to avoid "duplicate app" errors
const app = !getApps().length ? initializeApp(FIREBASE_CONFIG) : getApp();

// Initialize Auth
export const auth = getAuth(app);
