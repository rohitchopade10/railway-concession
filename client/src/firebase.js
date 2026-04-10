import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAvuk4BipocupBD27F1fw87beiqWv_u6dk",
  authDomain: "railwayconsession-e011c.firebaseapp.com",
  databaseURL: "https://railwayconsession-e011c-default-rtdb.firebaseio.com",
  projectId: "railwayconsession-e011c",
  storageBucket: "railwayconsession-e011c.firebasestorage.app",
  messagingSenderId: "553264238396",
  appId: "1:553264238396:web:595e47e394a4ce1b15d839",
  measurementId: "G-TX6QZF82VX"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;