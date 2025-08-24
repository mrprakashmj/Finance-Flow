
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "financeflow-ilqn1",
  appId: "1:25604938901:web:a46776d07da09a19424f9c",
  storageBucket: "financeflow-ilqn1.firebasestorage.app",
  apiKey: "AIzaSyCBPhb5NAwi_UwRfiOCLq7u8VPIKupl_qc",
  authDomain: "financeflow-ilqn1.firebaseapp.com",
  messagingSenderId: "25604938901"
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
}

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
