// Import the functions you need from the SDKs you need

import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';
//import { getAnalytics } from "firebase/analytics";


// TODO: Add SDKs for Firebase products that you want to use

// https://firebase.google.com/docs/web/setup#available-libraries


// Your web app's Firebase configuration

// For Firebase JS SDK v7.20.0 and later, measurementId is optional

const firebaseConfig = {

  apiKey: "AIzaSyCZjBtIQQxZksnpkgORVjhO0qCVpSrHgSA",

  authDomain: "freightcompliance-8ac79.firebaseapp.com",

  projectId: "freightcompliance-8ac79",

  storageBucket: "freightcompliance-8ac79.firebasestorage.app",

  messagingSenderId: "907580155739",

  appId: "1:907580155739:web:d7e4a0b25c18f9a351dc7e",

  measurementId: "G-NLKVYQXDB0"

};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);

// Export Auth and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);