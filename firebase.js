import { initializeApp } from 'firebase/app';

import {
  getAuth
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

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const database = getDatabase(app);

export default app;
