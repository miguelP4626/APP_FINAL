// Importar funciones necesarias
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Configuración de tu proyecto
const firebaseConfig = {
    apiKey: "AIzaSyA_7pK6VnezE0IcZS19PMigZ9opdDPIPGI",
    authDomain: "proyectofinal-3f49d.firebaseapp.com",
    projectId: "proyectofinal-3f49d",
    storageBucket: "proyectofinal-3f49d.firebasestorage.app",
    messagingSenderId: "844708499862",
    appId: "1:844708499862:web:4b0f139b255938ba9e4db7"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// 🔥 Exportar Firestore y Auth
export const db = getFirestore(app);
export const auth = getAuth(app);