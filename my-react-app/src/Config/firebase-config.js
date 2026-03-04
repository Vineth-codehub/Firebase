import { initializeApp } from "firebase/app";
import {getAuth,GoogleAuthProvider} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCqtah0GqEFWXg5Nns8fBQ--Ymhi3uF3BY",
  authDomain: "fir-learning-7c504.firebaseapp.com",
  projectId: "fir-learning-7c504",
  storageBucket: "fir-learning-7c504.firebasestorage.app",
  messagingSenderId: "940289317222",
  appId: "1:940289317222:web:620487eb14a620789a50a7",
  measurementId: "G-S4DQ31FE6B"
};
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app);
export const googleProvider= new GoogleAuthProvider();