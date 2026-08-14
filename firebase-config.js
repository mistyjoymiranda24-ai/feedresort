import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


const firebaseConfig = {

    apiKey: "AIzaSyDTm4AMx3bTlrzW2MPxDts2HfEH1aP5LH8",

    authDomain: "resortfeed-c1dd8.firebaseapp.com",

    projectId: "resortfeed-c1dd8",

    storageBucket: "resortfeed-c1dd8.firebasestorage.app",

    messagingSenderId: "232940416826",

    appId: "1:232940416826:web:fb410b573f47ce6eb8aa03"

};


// Initialize Firebase

const app = initializeApp(firebaseConfig);


// Initialize Firestore

const db = getFirestore(app);


// Export Firestore

export { db };