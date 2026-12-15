// Import the functions you need from the SDKs you need
import {
    initializeApp
} from "firebase/app";
import {
    getAnalytics
} from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDaIR7nTrPjSOESmz1gdJVxmobjWzy50lI",
    authDomain: "guruji-1982.firebaseapp.com",
    projectId: "guruji-1982",
    storageBucket: "guruji-1982.firebasestorage.app",
    messagingSenderId: "973441608459",
    appId: "1:973441608459:web:c860f1c3b64c198b7c100e",
    measurementId: "G-368D56N838"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);