import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC9F-dUxMV3CVEHs4fx4ykD6i_-xsRLguI",
  authDomain: "exam-management-system-5918b.firebaseapp.com",
  projectId: "exam-management-system-5918b",
  storageBucket: "exam-management-system-5918b.appspot.com",
  messagingSenderId: "605574976071",
  appId: "1:605574976071:web:8648f358038cf81c85d762",
};

const app = initializeApp(firebaseConfig);

// Export Firestore only (no Storage needed for now)
export const db = getFirestore(app);