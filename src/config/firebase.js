import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
// Import the specific React Native Auth modules
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBSdWyCaZm_sYD7SLtqzBxlVRkdre7dquM",
  authDomain: "smartshopping-84e2b.firebaseapp.com",
  projectId: "smartshopping-84e2b",
  storageBucket: "smartshopping-84e2b.firebasestorage.app",
  messagingSenderId: "550417366652",
  appId: "1:550417366652:web:019c90213e1da0f35d93f9",
  measurementId: "G-B4NN98369W"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Tell Firebase to use AsyncStorage for mobile
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});