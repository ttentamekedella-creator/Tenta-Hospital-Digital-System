import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  initializeApp,
  getApp,
  getApps
} from 'firebase/app';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence
} from 'firebase/auth';

import {
  getDatabase
} from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCTjBC6nkcqhmB4TTo7WSEdqW8yWf1LEFA",
  authDomain: "tenta-hospital-digital-system.firebaseapp.com",
  databaseURL: "https://tenta-hospital-digital-system-default-rtdb.firebaseio.com",
  projectId: "tenta-hospital-digital-system",
  storageBucket: "tenta-hospital-digital-system.firebasestorage.app",
  messagingSenderId: "1055676050393",
  appId: "1:1055676050393:web:fc6307ca44274c5f8487c8",
  measurementId: "G-CFTF5VM8SQ"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const database = getDatabase(app);

export { auth, database };
export default app;
