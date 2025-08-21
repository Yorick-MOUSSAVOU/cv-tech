import{getApp, getApps, initializeApp} from 'firebase/app';
import{getAuth} from 'firebase/auth';
import{getFirestore} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';


const firebaseConfig = {
  apiKey: "AIzaSyCtYRSJiRF8EDgFTcAibL3ljx9YIn30iGY",
  authDomain: "cv-tech-64c48.firebaseapp.com",
  projectId: "cv-tech-64c48",
  storageBucket: "cv-tech-64c48.firebasestorage.app",
  messagingSenderId: "1052449403647",
  appId: "1:1052449403647:web:6a11098a651ba87f5cd2ca"
};

  const app = getApps.length > 0 ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app)

  export { auth, db, storage };