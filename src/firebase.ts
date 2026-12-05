import { getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAK4gahm6I2JsQc5yOfm0ora6Ag7WYhHgk",
  authDomain: "brew-portal-in-the-cloud-aaa72.firebaseapp.com",
  projectId: "brew-portal-in-the-cloud-aaa72",
  storageBucket: "brew-portal-in-the-cloud-aaa72.firebasestorage.app",
  messagingSenderId: "52541340140",
  appId: "1:52541340140:web:4c3c933c5eae6e78d968c9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { auth };
export default db;